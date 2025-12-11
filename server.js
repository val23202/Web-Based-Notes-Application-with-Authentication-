const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const auth = require('./routes/auth');
const notes = require('./routes/notes');
const app = express();
app.use(cors());
app.use(express.json());
mongoose.connect('mongodb://127.0.0.1:27017/notesapp');
app.use('/api', auth);
app.use('/api/notes', notes);
app.listen(5000, () => console.log('Server started on 5000'));
const cron = require("node-cron");
const Note = require("./models/Note");

cron.schedule("* * * * *", async () => {
  const now = new Date();
  const notes = await Note.find({
    reminderDate: { $lte: now },
    isReminderSent: false
  });

  for (let note of notes) {
    console.log("🔔 Reminder:", note.title);
    note.isReminderSent = true;
    await note.save();
  }
});
