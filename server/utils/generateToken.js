const jwt = require('jsonwebtoken');
const { JWT_SECRET, NODE_ENV } = require('../config/env');

const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '7d'
  });
};

const isCrossSiteHttps = () =>
  NODE_ENV === 'production' || Boolean(process.env.RENDER);

const sendTokenCookie = (res, token) => {
  const prod = isCrossSiteHttps();
  const cookieOptions = {
    httpOnly: true,
    secure: prod,
    sameSite: prod ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  };

  res.cookie('civix_token', token, cookieOptions);
};

const clearTokenCookie = (res) => {
  const prod = isCrossSiteHttps();
  res.clearCookie('civix_token', {
    httpOnly: true,
    secure: prod,
    sameSite: prod ? 'none' : 'lax'
  });
};

module.exports = {
  generateToken,
  isCrossSiteHttps,
  sendTokenCookie,
  clearTokenCookie
};
