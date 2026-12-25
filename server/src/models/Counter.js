const mongoose = require('mongoose');

/**
 * Atomic sequence counter used to generate guaranteed unique ticket numbers (e.g., CD-1001).
 * Adding an offset (1000) to the incremented sequence avoids MongoDB $inc/$setOnInsert conflicts.
 */
const counterSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
    },
    seq: {
      type: Number,
    },
  },
  { versionKey: false }
);

counterSchema.statics.getNextSequence = async function getNextSequence(name, startAt = 1000) {
  const counter = await this.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return startAt + counter.seq;
};

const Counter = mongoose.model('Counter', counterSchema);

module.exports = Counter;
