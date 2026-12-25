const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const {
  setupTestDb,
  clearTestDb,
  teardownTestDb,
  createTestUser,
} = require('./setup');

beforeAll(async () => {
  await setupTestDb();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await teardownTestDb();
});

describe('Auth & Health API', () => {
  test('GET /api/health returns service status ok', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database).toBe('connected');
  });

  test('POST /api/auth/register creates employee account and never exposes password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Rudra Test',
      email: 'rudra@clouddesk.test',
      password: 'Password123',
      role: 'admin', // attempted privilege escalation must be ignored
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe('rudra@clouddesk.test');
    expect(res.body.data.user.role).toBe('employee');
    expect(res.body.data.user.password).toBeUndefined();

    const dbUser = await User.findOne({ email: 'rudra@clouddesk.test' }).select('+password');
    expect(dbUser.password).not.toBe('Password123');
    expect(dbUser.role).toBe('employee');
  });

  test('POST /api/auth/register rejects duplicate email with 409', async () => {
    await createTestUser({ email: 'dup@clouddesk.test' });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Another Person',
      email: 'dup@clouddesk.test',
      password: 'Password123',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/register rejects weak password with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Weak Pass',
      email: 'weak@clouddesk.test',
      password: 'simplepassword',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/login authenticates valid user and returns JWT', async () => {
    await createTestUser({
      email: 'login@clouddesk.test',
      password: 'Password123',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'login@clouddesk.test',
      password: 'Password123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.password).toBeUndefined();
  });

  test('POST /api/auth/login rejects invalid credentials with 401', async () => {
    await createTestUser({
      email: 'valid@clouddesk.test',
      password: 'Password123',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'valid@clouddesk.test',
      password: 'WrongPassword1',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('GET /api/auth/me rejects unauthenticated access with 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('PATCH /api/auth/profile updates current user name', async () => {
    const { token } = await createTestUser({ name: 'Old Name' });

    const res = await request(app)
      .patch('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated Name' });

    expect(res.status).toBe(200);
    expect(res.body.data.user.name).toBe('Updated Name');
  });

  test('PATCH /api/auth/password verifies current password before updating', async () => {
    const { token } = await createTestUser({
      email: 'pw@clouddesk.test',
      password: 'OldPassword1',
    });

    const badRes = await request(app)
      .patch('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'WrongPassword1',
        newPassword: 'NewPassword2',
      });
    expect(badRes.status).toBe(400);

    const okRes = await request(app)
      .patch('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'OldPassword1',
        newPassword: 'NewPassword2',
      });
    expect(okRes.status).toBe(200);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'pw@clouddesk.test',
      password: 'NewPassword2',
    });
    expect(loginRes.status).toBe(200);
  });
});
