const jwt = require('jsonwebtoken');
const { JWT_SECRET, NODE_ENV } = require('../config/env');

const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '7d'
  });
};

const sendTokenCookie = (res, token) => {
  const isProduction = NODE_ENV === 'production';
  const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  };

  res.cookie('civix_token', token, cookieOptions);
};

const clearTokenCookie = (res) => {
  const isProduction = NODE_ENV === 'production';
  res.clearCookie('civix_token', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax'
  });
};

module.exports = {
  generateToken,
  sendTokenCookie,
  clearTokenCookie
};
