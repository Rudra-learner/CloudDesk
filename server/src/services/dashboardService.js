const Ticket = require('../models/Ticket');
const User = require('../models/User');
const {
  ROLES,
  TICKET_STATUSES,
  TICKET_PRIORITIES,
  TICKET_CATEGORIES,
} = require('../utils/constants');

async function getDashboardStats(user) {
  const isAdmin = user.role === ROLES.ADMIN;
  const matchStage = isAdmin ? {} : { createdBy: user._id };

  const [aggregation] = await Ticket.aggregate([
    { $match: matchStage },
    {
      $facet: {
        totals: [{ $count: 'count' }],
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
        byCategory: [{ $group: { _id: '$category', count: { $sum: 1 } } }],
      },
    },
  ]);

  const statusMap = Object.fromEntries(TICKET_STATUSES.map((s) => [s, 0]));
  for (const entry of aggregation.byStatus || []) {
    if (entry._id in statusMap) statusMap[entry._id] = entry.count;
  }

  const priorityMap = Object.fromEntries(TICKET_PRIORITIES.map((p) => [p, 0]));
  for (const entry of aggregation.byPriority || []) {
    if (entry._id in priorityMap) priorityMap[entry._id] = entry.count;
  }

  const categoryMap = Object.fromEntries(TICKET_CATEGORIES.map((c) => [c, 0]));
  for (const entry of aggregation.byCategory || []) {
    if (entry._id in categoryMap) categoryMap[entry._id] = entry.count;
  }

  const recentTickets = await Ticket.find(matchStage)
    .populate('createdBy', 'name email role')
    .populate('assignedTo', 'name email role')
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();

  const totalTickets = aggregation.totals?.[0]?.count || 0;
  const openTickets = statusMap.Open;
  const inProgressTickets = statusMap['In Progress'];
  const resolvedTickets = statusMap.Resolved;
  const closedTickets = statusMap.Closed;
  const highPriorityTickets = priorityMap.High + priorityMap.Critical;

  const summary = {
    totalTickets,
    openTickets,
    inProgressTickets,
    resolvedTickets,
    closedTickets,
    highPriorityTickets,
  };

  if (isAdmin) {
    summary.totalUsers = await User.countDocuments();
  }

  return {
    scope: isAdmin ? 'global' : 'personal',
    summary,
    statusDistribution: TICKET_STATUSES.map((name) => ({
      name,
      value: statusMap[name],
    })),
    priorityDistribution: TICKET_PRIORITIES.map((name) => ({
      name,
      value: priorityMap[name],
    })),
    categoryDistribution: TICKET_CATEGORIES.map((name) => ({
      name,
      value: categoryMap[name],
    })),
    recentTickets: recentTickets.map((t) => ({
      ...t,
      id: t._id,
    })),
  };
}

module.exports = { getDashboardStats };
