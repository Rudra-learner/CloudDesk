require('dotenv').config();

const { connectDatabase, disconnectDatabase } = require('../config/database');
const User = require('../models/User');
const Ticket = require('../models/Ticket');
const { ROLES } = require('../utils/constants');

/**
 * Optional local development seed script.
 * Reads credentials from environment variables so no secrets are committed in source code.
 * Never runs automatically and refuses to run when NODE_ENV=production.
 */
async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seeding is disabled in production environments.');
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const employeeEmail = process.env.SEED_EMPLOYEE_EMAIL;
  const employeePassword = process.env.SEED_EMPLOYEE_PASSWORD;

  if (!adminEmail || !adminPassword || !employeeEmail || !employeePassword) {
    throw new Error(
      'Set SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_EMPLOYEE_EMAIL, and SEED_EMPLOYEE_PASSWORD in server/.env before running the seed script.'
    );
  }

  await connectDatabase();

  let admin = await User.findOne({ email: adminEmail.toLowerCase() });
  if (!admin) {
    admin = await User.create({
      name: 'CloudDesk Admin',
      email: adminEmail.toLowerCase(),
      password: adminPassword,
      role: ROLES.ADMIN,
    });
    console.log(`Created admin user: ${admin.email}`);
  } else {
    console.log(`Admin user already exists: ${admin.email}`);
  }

  let employee = await User.findOne({ email: employeeEmail.toLowerCase() });
  if (!employee) {
    employee = await User.create({
      name: 'Priya Sharma',
      email: employeeEmail.toLowerCase(),
      password: employeePassword,
      role: ROLES.EMPLOYEE,
    });
    console.log(`Created employee user: ${employee.email}`);
  } else {
    console.log(`Employee user already exists: ${employee.email}`);
  }

  const existingTickets = await Ticket.countDocuments();
  if (existingTickets === 0) {
    const sampleTickets = [
      {
        title: 'Production Kubernetes cluster autoscaler stalled',
        description:
          'Worker node scaling in ap-south-1 has stopped adding instances despite pending pods exceeding CPU thresholds for 20 minutes.',
        category: 'Cloud',
        priority: 'Critical',
        status: 'In Progress',
        createdBy: employee._id,
        assignedTo: admin._id,
        comments: [
          {
            author: admin._id,
            body: 'Investigating IAM role permissions for the cluster autoscaler service account.',
          },
        ],
        activityHistory: [
          {
            action: 'created',
            description: `Ticket created by ${employee.name}`,
            performedBy: employee._id,
          },
          {
            action: 'assigned',
            description: `${admin.name} assigned this ticket to ${admin.name}`,
            performedBy: admin._id,
          },
          {
            action: 'status_changed',
            description: `${admin.name} changed status from Open to In Progress`,
            performedBy: admin._id,
          },
        ],
      },
      {
        title: 'VPN drops intermittently on macOS Sequoia clients',
        description:
          'Multiple remote engineers report WireGuard VPN disconnects every 15-20 minutes when switching Wi-Fi access points.',
        category: 'Network',
        priority: 'High',
        status: 'Open',
        createdBy: employee._id,
        assignedTo: null,
        activityHistory: [
          {
            action: 'created',
            description: `Ticket created by ${employee.name}`,
            performedBy: employee._id,
          },
        ],
      },
      {
        title: 'Rotate expired TLS certificate on staging ingress',
        description:
          'The staging API gateway is returning certificate expiration warnings in CI integration tests.',
        category: 'Security',
        priority: 'High',
        status: 'Resolved',
        createdBy: admin._id,
        assignedTo: admin._id,
        resolutionNotes:
          'Renewed the cert-manager ClusterIssuer secret and verified automated renewal cron job.',
        activityHistory: [
          {
            action: 'created',
            description: `Ticket created by ${admin.name}`,
            performedBy: admin._id,
          },
          {
            action: 'status_changed',
            description: `${admin.name} changed status from Open to Resolved`,
            performedBy: admin._id,
          },
        ],
      },
      {
        title: 'Docker Desktop fails to start after OS update',
        description:
          'Docker engine hangs on "Starting the Docker Engine..." after applying the latest workstation security patch.',
        category: 'Software',
        priority: 'Medium',
        status: 'Open',
        createdBy: employee._id,
        assignedTo: admin._id,
        activityHistory: [
          {
            action: 'created',
            description: `Ticket created by ${employee.name}`,
            performedBy: employee._id,
          },
        ],
      },
      {
        title: 'External USB-C dock display flickering',
        description:
          'Secondary 4K monitor attached through the desk dock blanks out briefly whenever under heavy GPU load.',
        category: 'Hardware',
        priority: 'Low',
        status: 'Closed',
        createdBy: employee._id,
        assignedTo: admin._id,
        resolutionNotes:
          'Replaced HDMI cable with certified DisplayPort 1.4 cable and updated dock firmware.',
        activityHistory: [
          {
            action: 'created',
            description: `Ticket created by ${employee.name}`,
            performedBy: employee._id,
          },
          {
            action: 'status_changed',
            description: `${admin.name} changed status from Open to Closed`,
            performedBy: admin._id,
          },
        ],
      },
    ];

    for (const item of sampleTickets) {
      await Ticket.create(item);
    }
    console.log(`Seeded ${sampleTickets.length} sample tickets.`);
  } else {
    console.log(`Skipping ticket seed (${existingTickets} tickets already present).`);
  }
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
