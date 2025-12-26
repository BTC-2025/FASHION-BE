const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const authenticateAdmin = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.type !== 'admin') {  // Ensure admin token
      return res.status(403).json({ error: 'Invalid token type' });
    }
    const admin = await Admin.findByPk(decoded.adminId);
    if (!admin) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    req.admin = admin;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

module.exports = { authenticateAdmin };