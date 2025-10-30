const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  ticketNumber: {
    type: String,
    unique: true,
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['Technical', 'Billing', 'General', 'Account', 'Feature Request', 'Bug Report'],
    default: 'General'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  status: {
    type: String,
    enum: ['Open', 'Assigned', 'In Progress', 'Pending', 'Resolved', 'Closed'],
    default: 'Open'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    message: String,
    isInternal: Boolean,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  tags: [String],
  resolvedAt: Date,
  closedAt: Date,
  resolution: String
}, {
  timestamps: true
});

// ✅ Auto-generate ticketNumber safely
ticketSchema.pre('save', async function (next) {
  try {
    if (!this.ticketNumber) {
      // Generate unique ticket number with timestamp to avoid duplicates
      const uniqueSuffix = Date.now().toString().slice(-6); // last 6 digits of timestamp
      this.ticketNumber = `TKT-${uniqueSuffix}`;
    }
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model('Ticket', ticketSchema);
