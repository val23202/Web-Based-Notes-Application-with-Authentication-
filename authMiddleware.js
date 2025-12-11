const jwt = require('jsonwebtoken');
module.exports = (req, res, next) => {
  const t = req.headers.authorization?.split(' ')[1];
  try { req.user = jwt.verify(t, 'secret').id; next(); }
  catch { res.status(401).json('Unauthorized'); }
};
