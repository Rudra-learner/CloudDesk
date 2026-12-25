const mongoose = require('mongoose');
const {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} = require('../utils/constants');
const Counter = require('./Counter');

const commentSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    body: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      minlength: [1, 'Comment cannot be empty'],
      maxlength: [2000, 'Comment cannot exceed 2000 characters'],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

const activitySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    meta: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

const ticketSchema = new mongoose.Schema(
  {
    ticketNumber: {
      type: String,
      unique: true,
      uppercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Ticket title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      required: [true, 'Ticket description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: TICKET_CATEGORIES,
        message: 'Invalid ticket category',
      },
    },
    priority: {
      type: String,
      enum: {
        values: TICKET_PRIORITIES,
        message: 'Invalid ticket priority',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      enum: {
        values: TICKET_STATUSES,
        message: 'Invalid ticket status',
      },
      default: 'Open',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    comments: {
      type: [commentSchema],
      default: [],
    },
    activityHistory: {
      type: [activitySchema],
      default: [],
    },
    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: [3000, 'Resolution notes cannot exceed 3000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

ticketSchema.index({ createdBy: 1, createdAt: -1 });
ticketSchema.index({ assignedTo: 1, status: 1 });
ticketSchema.index({ status: 1, priority: 1, createdAt: -1 });
ticketSchema.index({ category: 1, createdAt: -1 });
ticketSchema.index({ createdAt: -1 });

ticketSchema.pre('validate', async function assignTicketNumber(next) {
  if (this.isNew && !this.ticketNumber) {
    try {
      const seq = await Counter.getNextSequence('ticketNumber');
      this.ticketNumber = `CD-${seq}`;
    } catch (err) {
      return next(err);
    }
  }
  return next();
});

const Ticket = mongoose.model('Ticket', ticketSchema);

module.exports = Ticket;
