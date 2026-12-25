const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { authRateLimiter } = require('../middleware/rateLimiter');
const {
  registerSchema,
  loginSchema,
  changePasswordSchema
} = require('../validators/authValidators');

// Public auth routes with rate limiting
router.post(
  '/register',
  authRateLimiter,
  validate(registerSchema),
  authController.register
);

router.post(
  '/login',
  authRateLimiter,
  validate(loginSchema),
  authController.login
);

// Public OAuth 2.0 routes
router.get('/oauth/providers', authController.getOAuthProviders);
router.post('/oauth/:provider/init', authRateLimiter, authController.initFrontendOAuth);
router.post('/oauth/:provider/exchange', authRateLimiter, authController.exchangeFrontendOAuth);
router.get('/oauth/:provider', authRateLimiter, authController.initiateOAuth);
router.get('/oauth/:provider/callback', authRateLimiter, authController.handleOAuthCallback);

// Authenticated auth routes
router.post('/logout', protect, authController.logout);
router.get('/me', protect, authController.getCurrentUser);
router.patch(
  '/change-password',
  protect,
  validate(changePasswordSchema),
  authController.changePassword
);
router.post(
  '/change-password',
  protect,
  validate(changePasswordSchema),
  authController.changePassword
);

module.exports = router;
