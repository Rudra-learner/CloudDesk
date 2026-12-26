const request = require('supertest');
const mongoose = require('mongoose');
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

async function createSampleTicket(token, overrides = {}) {
  const res = await request(app)
    .post('/api/tickets')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'VPN client fails to connect',
      description: 'After upgrading my workstation, the corporate VPN client times out.',
      category: 'Network',
      priority: 'High',
      ...overrides,
    });
  return res;
}

describe('Tickets & RBAC API', () => {
  test('Unauthorized user cannot access tickets', async () => {
    const res = await request(app).get('/api/tickets');
    expect(res.status).toBe(401);
  });

  test('Employee can create a ticket with auto-generated unique ticketNumber', async () => {
    const { token } = await createTestUser();

    const first = await createSampleTicket(token);
    const second = await createSampleTicket(token, { title: 'Second incident report' });

    expect(first.status).toBe(201);
    expect(first.body.data.ticket.ticketNumber).toMatch(/^CD-\d+$/);
    expect(second.body.data.ticket.ticketNumber).not.toBe(
      first.body.data.ticket.ticketNumber
    );
    expect(first.body.data.ticket.status).toBe('Open');
    expect(first.body.data.ticket.activityHistory.length).toBe(1);
  });

  test('Rejects invalid ticket payload with 400', async () => {
    const { token } = await createTestUser();

    const res = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Hi',
        description: 'Short',
        category: 'InvalidCat',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test('Rejects invalid MongoDB ID format with 400', async () => {
    const { token } = await createTestUser();

    const res = await request(app)
      .get('/api/tickets/not-a-valid-id')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
  });

  test('Returns 404 for non-existent ticket ID', async () => {
    const { token } = await createTestUser();
    const missingId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .get(`/api/tickets/${missingId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });

  test('Employee only views own tickets; Admin views all tickets with filtering & search', async () => {
    const emp1 = await createTestUser({ email: 'emp1@clouddesk.test' });
    const emp2 = await createTestUser({ email: 'emp2@clouddesk.test' });
    const admin = await createTestUser({
      email: 'admin@clouddesk.test',
      role: ROLES.ADMIN,
    });

    await createSampleTicket(emp1.token, { title: 'Emp1 Cloud Outage', category: 'Cloud' });
    await createSampleTicket(emp2.token, { title: 'Emp2 Laptop Battery', category: 'Hardware' });

    const emp1List = await request(app)
      .get('/api/tickets')
      .set('Authorization', `Bearer ${emp1.token}`);
    expect(emp1List.status).toBe(200);
    expect(emp1List.body.data.tickets).toHaveLength(1);
    expect(emp1List.body.data.tickets[0].title).toBe('Emp1 Cloud Outage');

    const adminList = await request(app)
      .get('/api/tickets')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(adminList.body.data.tickets).toHaveLength(2);

    const filtered = await request(app)
      .get('/api/tickets?category=Cloud&search=Outage')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(filtered.body.data.tickets).toHaveLength(1);
    expect(filtered.body.data.tickets[0].category).toBe('Cloud');
  });

  test('Employee cannot view another employee ticket (403)', async () => {
    const emp1 = await createTestUser({ email: 'owner@clouddesk.test' });
    const emp2 = await createTestUser({ email: 'other@clouddesk.test' });

    const created = await createSampleTicket(emp1.token);
    const ticketId = created.body.data.ticket._id;

    const res = await request(app)
      .get(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${emp2.token}`);

    expect(res.status).toBe(403);
  });

  test('Employee can update own ticket title/description but cannot change status or priority', async () => {
    const emp = await createTestUser();
    const created = await createSampleTicket(emp.token);
    const ticketId = created.body.data.ticket._id;

    const forbidden = await request(app)
      .patch(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${emp.token}`)
      .send({ status: 'Resolved' });
    expect(forbidden.status).toBe(403);

    const ok = await request(app)
      .patch(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${emp.token}`)
      .send({ title: 'Updated VPN timeout issue' });
    expect(ok.status).toBe(200);
    expect(ok.body.data.ticket.title).toBe('Updated VPN timeout issue');
  });

  test('Admin can assign ticket, change status with resolution notes, and delete ticket', async () => {
    const emp = await createTestUser({ email: 'creator@clouddesk.test' });
    const admin = await createTestUser({
      email: 'ops@clouddesk.test',
      role: ROLES.ADMIN,
    });

    const created = await createSampleTicket(emp.token);
    const ticketId = created.body.data.ticket._id;

    // Employee forbidden from assigning or changing status or deleting
    const empAssign = await request(app)
      .patch(`/api/tickets/${ticketId}/assign`)
      .set('Authorization', `Bearer ${emp.token}`)
      .send({ assignedTo: admin.user._id });
    expect(empAssign.status).toBe(403);

    const empDelete = await request(app)
      .delete(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${emp.token}`);
    expect(empDelete.status).toBe(403);

    // Admin assigns ticket
    const assignRes = await request(app)
      .patch(`/api/tickets/${ticketId}/assign`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ assignedTo: admin.user._id });
    expect(assignRes.status).toBe(200);
    expect(assignRes.body.data.ticket.assignedTo._id).toBe(admin.user._id.toString());

    // Admin updates status with resolution notes
    const statusRes = await request(app)
      .patch(`/api/tickets/${ticketId}/status`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        status: 'Resolved',
        resolutionNotes: 'Reset VPN profile and rotated client certificate.',
      });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.ticket.status).toBe('Resolved');
    expect(statusRes.body.data.ticket.resolutionNotes).toContain('Reset VPN profile');

    // Admin deletes ticket
    const delRes = await request(app)
      .delete(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(delRes.status).toBe(200);

    const getAfter = await request(app)
      .get(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(getAfter.status).toBe(404);
  });

  test('Comment creation works for ticket owner and admin, denied for other employees', async () => {
    const emp1 = await createTestUser({ email: 'commenter1@clouddesk.test' });
    const emp2 = await createTestUser({ email: 'commenter2@clouddesk.test' });
    const admin = await createTestUser({
      email: 'commentadmin@clouddesk.test',
      role: ROLES.ADMIN,
    });

    const created = await createSampleTicket(emp1.token);
    const ticketId = created.body.data.ticket._id;

    const ownerComment = await request(app)
      .post(`/api/tickets/${ticketId}/comments`)
      .set('Authorization', `Bearer ${emp1.token}`)
      .send({ body: 'Attaching reproduction details shortly.' });
    expect(ownerComment.status).toBe(201);
    expect(ownerComment.body.data.ticket.comments).toHaveLength(1);

    const adminComment = await request(app)
      .post(`/api/tickets/${ticketId}/comments`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ body: 'Looking into this incident now.' });
    expect(adminComment.status).toBe(201);
    expect(adminComment.body.data.ticket.comments).toHaveLength(2);

    const outsiderComment = await request(app)
      .post(`/api/tickets/${ticketId}/comments`)
      .set('Authorization', `Bearer ${emp2.token}`)
      .send({ body: 'Should be blocked.' });
    expect(outsiderComment.status).toBe(403);
  });

  test('Rejects out-of-range pagination query parameters with 400', async () => {
    const { token } = await createTestUser();

    const pageZero = await request(app)
      .get('/api/tickets?page=0&limit=10')
      .set('Authorization', `Bearer ${token}`);
    expect(pageZero.status).toBe(400);

    const hugeLimit = await request(app)
      .get('/api/tickets?page=1&limit=999')
      .set('Authorization', `Bearer ${token}`);
    expect(hugeLimit.status).toBe(400);

    const validPage = await request(app)
      .get('/api/tickets?page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);
    expect(validPage.status).toBe(200);
    expect(validPage.body.meta.pagination.page).toBe(1);
    expect(validPage.body.meta.pagination.limit).toBe(10);
  });

  test('Search escapes regex special characters and matches literally', async () => {
    const { token } = await createTestUser();

    await createSampleTicket(token, { title: 'Invoice for Q4 2024' });
    await createSampleTicket(token, { title: 'Quarterly report (final)' });

    // `.*` must be treated literally (0 matches), not as a wildcard
    const wildcardAttempt = await request(app)
      .get(`/api/tickets?search=${encodeURIComponent('.*')}`)
      .set('Authorization', `Bearer ${token}`);
    expect(wildcardAttempt.status).toBe(200);
    expect(wildcardAttempt.body.data.tickets).toHaveLength(0);

    // Parentheses must match literally without throwing a regex syntax error
    const parenSearch = await request(app)
      .get(`/api/tickets?search=${encodeURIComponent('(final)')}`)
      .set('Authorization', `Bearer ${token}`);
    expect(parenSearch.status).toBe(200);
    expect(parenSearch.body.data.tickets).toHaveLength(1);
    expect(parenSearch.body.data.tickets[0].title).toBe('Quarterly report (final)');

    for (const char of ['(', ')', '[', ']', '$', '^', '+', '?']) {
      const res = await request(app)
        .get(`/api/tickets?search=${encodeURIComponent(char)}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data.tickets)).toBe(true);
    }
  });

  test('Rejects assigning ticket to non-existent user with 404', async () => {
    const emp = await createTestUser({ email: 'assignemp@clouddesk.test' });
    const admin = await createTestUser({
      email: 'assignadmin@clouddesk.test',
      role: ROLES.ADMIN,
    });

    const created = await createSampleTicket(emp.token);
    const ticketId = created.body.data.ticket._id;
    const fakeUserId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .patch(`/api/tickets/${ticketId}/assign`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ assignedTo: fakeUserId.toString() });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('Employee cannot edit a Resolved ticket (403)', async () => {
    const emp = await createTestUser({ email: 'resolvedemp@clouddesk.test' });
    const admin = await createTestUser({
      email: 'resolvedadmin@clouddesk.test',
      role: ROLES.ADMIN,
    });

    const created = await createSampleTicket(emp.token);
    const ticketId = created.body.data.ticket._id;

    await request(app)
      .patch(`/api/tickets/${ticketId}/status`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'Resolved', resolutionNotes: 'Fixed.' });

    const res = await request(app)
      .patch(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${emp.token}`)
      .send({ title: 'Trying to edit resolved ticket' });

    expect(res.status).toBe(403);
  });

  test('Admin can reopen a Closed ticket and no-op status updates do not spam activityHistory', async () => {
    const emp = await createTestUser({ email: 'reopenemp@clouddesk.test' });
    const admin = await createTestUser({
      email: 'reopenadmin@clouddesk.test',
      role: ROLES.ADMIN,
    });

    const created = await createSampleTicket(emp.token);
    const ticketId = created.body.data.ticket._id;

    const closed = await request(app)
      .patch(`/api/tickets/${ticketId}/status`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'Closed', resolutionNotes: 'Done.' });
    const historyAfterClose = closed.body.data.ticket.activityHistory.length;

    // Identical status + notes update must not append a redundant audit entry
    const noop = await request(app)
      .patch(`/api/tickets/${ticketId}/status`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'Closed', resolutionNotes: 'Done.' });
    expect(noop.status).toBe(200);
    expect(noop.body.data.ticket.activityHistory).toHaveLength(historyAfterClose);

    // Reopen Closed -> Open
    const reopened = await request(app)
      .patch(`/api/tickets/${ticketId}/status`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'Open', resolutionNotes: 'Reopened for follow-up.' });
    expect(reopened.status).toBe(200);
    expect(reopened.body.data.ticket.status).toBe('Open');
  });
});
