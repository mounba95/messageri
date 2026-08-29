const request = require('supertest');
const app = require('../src/app');
const { createTestUser, deleteTestUser, prisma } = require('./helpers');

describe('Auto-inscription (signup) et validation admin', () => {
  const email = `test-signup-${Date.now()}@direction.test`;
  let admin;
  let signedUpUserId;

  beforeAll(async () => {
    admin = await createTestUser({ role: 'ADMIN' });
  });

  afterAll(async () => {
    if (signedUpUserId) await deleteTestUser(signedUpUserId);
    await deleteTestUser(admin.user.id);
    await prisma.$disconnect();
  });

  it("crée un compte en attente et l'empêche de se connecter", async () => {
    const signupRes = await request(app).post('/api/auth/signup').send({
      matricule: `TEST-SIGNUP-${Date.now()}`,
      firstName: 'Nouvel',
      lastName: 'Agent',
      email,
      password: 'MonMdp123',
    });
    expect(signupRes.status).toBe(201);
    expect(signupRes.body.data.accountStatus).toBe('PENDING');
    expect(signupRes.body.data.role).toBe('AGENT');
    signedUpUserId = signupRes.body.data.id;

    const loginRes = await request(app).post('/api/auth/login').send({ email, password: 'MonMdp123' });
    expect(loginRes.status).toBe(403);
    expect(loginRes.body.message).toMatch(/attente/);
  });

  it('liste le compte dans les demandes en attente pour un admin', async () => {
    const res = await request(app).get('/api/users/pending').set('Authorization', `Bearer ${admin.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.some((u) => u.id === signedUpUserId)).toBe(true);
  });

  it('refuse l\'accès à un non-admin', async () => {
    const agent = await createTestUser();
    const res = await request(app).get('/api/users/pending').set('Authorization', `Bearer ${agent.token}`);
    expect(res.status).toBe(403);
    await deleteTestUser(agent.user.id);
  });

  it('permet la connexion une fois approuvé par un admin', async () => {
    const approveRes = await request(app)
      .post(`/api/users/${signedUpUserId}/approve`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.accountStatus).toBe('APPROVED');

    const loginRes = await request(app).post('/api/auth/login').send({ email, password: 'MonMdp123' });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.token).toBeTruthy();
  });
});
