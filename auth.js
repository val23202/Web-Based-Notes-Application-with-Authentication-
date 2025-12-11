const router = require('express').Router();
const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

router.post('/signup', async (req, res) => {
  const h = await bcrypt.hash(req.body.password, 10);
  await User.create({...req.body, password:h});
  res.json('ok');
});

router.post('/login', async (req, res) => {
  const u = await User.findOne({email:req.body.email});
  if(!u || !await bcrypt.compare(req.body.password, u.password))
    return res.status(401).json('invalid');
  const token = jwt.sign({id:u._id}, 'secret');
  res.json({token});
});

module.exports = router;
