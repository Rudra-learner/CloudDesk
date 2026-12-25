const request = require('supertest');
const app = require('../src/app');
const { ROLES } = require('../src/utils/constants');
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

describe('Dashboard & Users API', () => {
  test('GET /api/dashboard/stats returns accurate MongoDB-calculated metrics per role', async () => {
    const emp1 = await createTestUser({ email: 'd1@clouddesk.test' });
    const emp2 = await createTestUser({ email: 'd2@clouddesk.test' });
    const admin = await createTestUser({
      email: 'dadmin@clouddesk.test',
      role: ROLES.ADMIN,
    });

    const t1 = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${emp1.token}`)
      .send({
        title: 'Critical DB latency spike',
        description: 'Primary replica read queries exceeding 5 seconds latency.',
        category: 'Cloud',
        priority: 'Critical',
      });

    await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${emp1.token}`)
      .send({
        title: 'Minor UI alignment bug',
        description: 'Footer overlaps sidebar on narrow tablet viewport sizes.',
        category: 'Software',
        priority: 'Low',
      });

    await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${emp2.token}`)
      .send({
        title: 'Office router restart needed',
        description: 'Third floor wireless access point is unresponsive today.',
        category: 'Network',
        priority: 'High',
      });

    await request(app)
      .patch(`/api/tickets/${t1.body.data.ticket._id}/status`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'Resolved', resolutionNotes: 'Added missing compound index.' });

    const adminStats = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${admin.token}`);

    expect(adminStats.status).toBe(200);
    expect(adminStats.body.data.scope).toBe('global');
    expect(adminStats.body.data.summary.totalTickets).toBe(3);
    expect(adminStats.body.data.summary.openTickets).toBe(2);
    expect(adminStats.body.data.summary.resolvedTickets).toBe(1);
    expect(adminStats.body.data.summary.highPriorityTickets).toBe(2);
    expect(adminStats.body.data.summary.totalUsers).toBe(3);

    const emp1Stats = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${emp1.token}`);

    expect(emp1Stats.status).toBe(200);
    expect(emp1Stats.body.data.scope).toBe('personal');
    expect(emp1Stats.body.data.summary.totalTickets).toBe(2);
    expect(emp1Stats.body.data.summary.resolvedTickets).toBe(1);
    expect(emp1Stats.body.data.summary.highPriorityTickets).toBe(1);
  });

  test('GET /api/users is restricted to admins and hides passwords', async () => {
    const emp = await createTestUser({ email: 'uemp@clouddesk.test' });
    const admin = await createTestUser({
      email: 'uadmin@clouddesk.test',
      role: ROLES.ADMIN,
    });

    const empRes = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${emp.token}`);
    expect(empRes.status).toBe(403);

    const adminRes = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.data.users).toHaveLength(2);
    for (const user of adminRes.body.data.users) {
      expect(user.password).toBeUndefined();
    }
  });
});
