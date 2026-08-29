const request = require('supertest');
const app = require('../src/app');
const { createTestUser, deleteTestUser, prisma } = require('./helpers');

describe('Messagerie privée et groupes (flux complet)', () => {
  let userA;
  let userB;
  let userC;

  beforeAll(async () => {
    [userA, userB, userC] = await Promise.all([createTestUser(), createTestUser(), createTestUser()]);
  });

  afterAll(async () => {
    await Promise.all([userA, userB, userC].map((u) => deleteTestUser(u.user.id)));
    await prisma.$disconnect();
  });

  const authHeader = (u) => ({ Authorization: `Bearer ${u.token}` });

  it('crée une conversation privée, envoie/liste/édite/réagit/supprime un message', async () => {
    const createRes = await request(app)
      .post('/api/conversations')
      .set(authHeader(userA))
      .send({ type: 'PRIVATE', userId: userB.user.id });
    expect(createRes.status).toBe(201);
    const conversationId = createRes.body.data.id;

    const sendRes = await request(app)
      .post('/api/messages')
      .set(authHeader(userA))
      .send({ conversationId, content: 'Bonjour, ceci est un test.', type: 'TEXT' });
    expect(sendRes.status).toBe(201);
    const messageId = sendRes.body.data.id;
    expect(sendRes.body.data.content).toBe('Bonjour, ceci est un test.');

    const listRes = await request(app).get(`/api/conversations/${conversationId}/messages`).set(authHeader(userB));
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(1);

    const editRes = await request(app)
      .put(`/api/messages/${messageId}`)
      .set(authHeader(userA))
      .send({ content: 'Message modifié.' });
    expect(editRes.status).toBe(200);
    expect(editRes.body.data.isEdited).toBe(true);

    // B ne peut pas modifier le message de A
    const forbiddenEdit = await request(app)
      .put(`/api/messages/${messageId}`)
      .set(authHeader(userB))
      .send({ content: 'Tentative interdite' });
    expect(forbiddenEdit.status).toBe(403);

    const reactRes = await request(app)
      .post(`/api/messages/${messageId}/reactions`)
      .set(authHeader(userB))
      .send({ emoji: '👍' });
    expect(reactRes.status).toBe(200);
    expect(reactRes.body.data.reactions).toHaveLength(1);

    const deleteForMeRes = await request(app).delete(`/api/messages/${messageId}`).set(authHeader(userB)).query({ scope: 'me' });
    expect(deleteForMeRes.status).toBe(200);

    // Le message a disparu pour B...
    const listAfterDeleteForMe = await request(app).get(`/api/conversations/${conversationId}/messages`).set(authHeader(userB));
    expect(listAfterDeleteForMe.body.data).toHaveLength(0);
    // ...mais reste visible pour A
    const listStillForA = await request(app).get(`/api/conversations/${conversationId}/messages`).set(authHeader(userA));
    expect(listStillForA.body.data).toHaveLength(1);

    const deleteForEveryoneRes = await request(app)
      .delete(`/api/messages/${messageId}`)
      .set(authHeader(userA))
      .query({ scope: 'everyone' });
    expect(deleteForEveryoneRes.status).toBe(200);

    const listAfterFullDelete = await request(app).get(`/api/conversations/${conversationId}/messages`).set(authHeader(userA));
    expect(listAfterFullDelete.body.data[0].isDeletedForEveryone).toBe(true);
    expect(listAfterFullDelete.body.data[0].content).toBeNull();
  });

  it('empêche un utilisateur non-membre de lire une conversation privée', async () => {
    const createRes = await request(app)
      .post('/api/conversations')
      .set(authHeader(userA))
      .send({ type: 'PRIVATE', userId: userB.user.id });
    const conversationId = createRes.body.data.id;

    const res = await request(app).get(`/api/conversations/${conversationId}/messages`).set(authHeader(userC));
    expect(res.status).toBe(403);
  });

  it('gère un groupe : création, ajout membre, promotion admin, retrait, suppression', async () => {
    const createGroupRes = await request(app)
      .post('/api/groups')
      .set(authHeader(userA))
      .send({ name: 'Groupe de test', description: 'desc', memberIds: [userB.user.id] });
    expect(createGroupRes.status).toBe(201);
    const groupId = createGroupRes.body.data.id;
    expect(createGroupRes.body.data.members).toHaveLength(2);

    const addMemberRes = await request(app)
      .post(`/api/groups/${groupId}/members`)
      .set(authHeader(userA))
      .send({ memberIds: [userC.user.id] });
    expect(addMemberRes.status).toBe(200);
    expect(addMemberRes.body.data.members).toHaveLength(3);

    // B (simple membre) ne peut pas promouvoir C
    const forbiddenPromote = await request(app)
      .put(`/api/conversations/${groupId}/members/${userC.user.id}`)
      .set(authHeader(userB))
      .send({ role: 'ADMIN' });
    expect(forbiddenPromote.status).toBe(403);

    // A (créateur/admin) peut promouvoir C
    const promoteRes = await request(app)
      .put(`/api/conversations/${groupId}/members/${userC.user.id}`)
      .set(authHeader(userA))
      .send({ role: 'ADMIN' });
    expect(promoteRes.status).toBe(200);
    const cMembership = promoteRes.body.data.members.find((m) => m.userId === userC.user.id);
    expect(cMembership.role).toBe('ADMIN');

    const removeRes = await request(app).delete(`/api/groups/${groupId}/members/${userB.user.id}`).set(authHeader(userA));
    expect(removeRes.status).toBe(200);

    // B ne peut plus accéder au groupe
    const forbiddenAccess = await request(app).get(`/api/conversations/${groupId}/messages`).set(authHeader(userB));
    expect(forbiddenAccess.status).toBe(403);

    const deleteGroupRes = await request(app).delete(`/api/groups/${groupId}`).set(authHeader(userC));
    expect(deleteGroupRes.status).toBe(200);
  });
});
