const request = require('supertest');
const app = require('../src/app');
const { createTestUser, deleteTestUser, prisma } = require('./helpers');

describe('POST /api/auth/login', () => {
  let testUser;

  beforeAll(async () => {
    // Le mot de passe est haché dans createTestUser avec bcrypt, mais on a
    // besoin du mot de passe en clair pour tester le login : on le recrée
    // directement ici plutôt que de faire confiance à la valeur par défaut.
    testUser = await createTestUser();
  });

  afterAll(async () => {
    await deleteTestUser(testUser.user.id);
    await prisma.$disconnect();
  });

  it('refuse un mot de passe incorrect', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testUser.user.email, password: 'wrong-password' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('refuse un email inconnu', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'inconnu@direction.test', password: 'whatever123' });

    expect(res.status).toBe(401);
  });

  it('accepte les bons identifiants et renvoie un token + le profil sans mot de passe', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testUser.user.email, password: 'Test@1234' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe(testUser.user.email);
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('protège une route authentifiée avec le token reçu', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: testUser.user.email, password: 'Test@1234' });

    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${login.body.data.token}`);
    expect(me.status).toBe(200);
    expect(me.body.data.id).toBe(testUser.user.id);

    const noToken = await request(app).get('/api/auth/me');
    expect(noToken.status).toBe(401);
  });
});
