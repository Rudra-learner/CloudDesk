const User = require('../models/User');
const Ticket = require('../models/Ticket');
const { ROLE_VALUES } = require('../utils/constants');

async function listUsers({ role } = {}) {
  const filter = {};
  if (role && ROLE_VALUES.includes(role)) {
    filter.role = role;
  }

  const [users, createdStats, assignedStats] = await Promise.all([
    User.find(filter).select('-password').sort({ createdAt: -1 }).lean(),
    Ticket.aggregate([
      { $group: { _id: '$createdBy', count: { $sum: 1 } } },
    ]),
    Ticket.aggregate([
      { $match: { assignedTo: { $ne: null } } },
      { $group: { _id: '$assignedTo', count: { $sum: 1 } } },
    ]),
  ]);

  const createdMap = new Map(createdStats.map((s) => [s._id.toString(), s.count]));
  const assignedMap = new Map(assignedStats.map((s) => [s._id.toString(), s.count]));

  return users.map((user) => ({
    id: user._id,
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    ticketsCreated: createdMap.get(user._id.toString()) || 0,
    ticketsAssigned: assignedMap.get(user._id.toString()) || 0,
  }));
}

module.exports = { listUsers };
