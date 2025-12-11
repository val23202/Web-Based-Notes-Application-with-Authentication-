const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    title: String,
    content: String,
    userId: String,

    reminderDate: {
      type: Date,
      required: false
    },
    isReminderSent: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Note', noteSchema);
