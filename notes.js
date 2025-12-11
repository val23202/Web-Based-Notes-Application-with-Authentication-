const router = require('express').Router();
const Note = require('../models/Note');
const auth = require('../middleware/authMiddleware');

router.get('/', auth, async (req, res) => {
  res.json(await Note.find({userId: req.user}).sort({createdAt:-1}));
});
router.post('/', auth, async (req, res) => {
  const n = await Note.create({...req.body, userId:req.user});
  res.json(n);
});
router.put('/:id', auth, async (req, res) => {
  const updated = await Note.findOneAndUpdate(
    {_id:req.params.id, userId:req.user},
    {$set:{title:req.body.title, content:req.body.content}},
    {new:true}
  );
  res.json(updated||{});
});
router.delete('/:id', auth, async (req, res) => {
  await Note.deleteOne({_id:req.params.id, userId:req.user});
  res.json('deleted');
});
module.exports = router;
router.get("/reminders/due", auth, async (req, res) => {
  const now = new Date();

  const reminders = await Note.find({
    userId: req.user.id,
    reminderDate: { $lte: now },
    isReminderSent: false
  });

  res.json(reminders);
});
router.put("/reminders/:id", auth, async (req, res) => {
  await Note.findByIdAndUpdate(req.params.id, {
    isReminderSent: true
  });
  res.json({ message: "Reminder displayed" });
});
