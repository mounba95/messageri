const request = require('supertest');
const app = require('../src/app');
const { createTestUser, deleteTestUser, prisma } = require('./helpers');

describe('GET /api/search', () => {
  let userA;
  let userB;
  let conversationId;

  beforeAll(async () => {
    [userA, userB] = await Promise.all([createTestUser(), createTestUser({ firstName: 'Rechercheunique' })]);

    const conv = await request(app)
      .post('/api/conversations')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ type: 'PRIVATE', userId: userB.user.id });
    conversationId = conv.body.data.id;

    await request(app)
      .post('/api/messages')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ conversationId, content: 'phrase-cle-introuvable-ailleurs dans ce message', type: 'TEXT' });
  });

  afterAll(async () => {
    await deleteTestUser(userA.user.id);
    await deleteTestUser(userB.user.id);
    await prisma.$disconnect();
  });

  it('trouve un utilisateur par prénom', async () => {
    const res = await request(app).get('/api/search').query({ q: 'Rechercheunique' }).set('Authorization', `Bearer ${userA.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.users.some((u) => u.id === userB.user.id)).toBe(true);
  });

  it('trouve un message par contenu (recherche plein texte)', async () => {
    const res = await request(app)
      .get('/api/search')
      .query({ q: 'phrase-cle-introuvable-ailleurs' })
      .set('Authorization', `Bearer ${userA.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.messages.some((m) => m.conversationId === conversationId)).toBe(true);
  });

  it('renvoie des listes vides pour une requête trop courte', async () => {
    const res = await request(app).get('/api/search').query({ q: 'a' }).set('Authorization', `Bearer ${userA.token}`);
    expect(res.body.data.users).toHaveLength(0);
    expect(res.body.data.messages).toHaveLength(0);
  });
});
