process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'clouddesk-isolated-test-secret-key-2026';
process.env.JWT_EXPIRES_IN = '1h';

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../src/models/User');
const { signToken } = require('../src/utils/tokenUtils');
const { ROLES } = require('../src/utils/constants');

let mongoServer;

async function setupTestDb() {
  mongoServer = await MongoMemoryServer.create({
    binary: { version: '7.0.14' },
  });
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}

async function clearTestDb() {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
}

async function teardownTestDb() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
}

async function createTestUser({
  name = 'Test Employee',
  email = 'employee@clouddesk.test',
  password = 'Password123',
  role = ROLES.EMPLOYEE,
} = {}) {
  const user = await User.create({ name, email, password, role });
  const token = signToken(user);
  return { user, token };
}

module.exports = {
  setupTestDb,
  clearTestDb,
  teardownTestDb,
  createTestUser,
};
