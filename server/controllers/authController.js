const authService = require('../services/authService');
const { oauthService, OAUTH_STATE_COOKIE } = require('../services/oauthService');
const { CLIENT_URL } = require('../config/env');
const { isCrossSiteHttps, sendTokenCookie, clearTokenCookie } = require('../utils/generateToken');
const { successResponse } = require('../utils/responseHandler');

/**
 * @route   POST /api/auth/register
 * @desc    Register a new citizen account
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const { user, token } = await authService.register(req.body);
    sendTokenCookie(res, token);
    return successResponse(
      res,
      201,
      'Registration successful. Welcome to CIVIX!',
      { user, token }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user & get token cookie
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.login(email, password);
    sendTokenCookie(res, token);
    return successResponse(
      res,
      200,
      `Welcome back, ${user.name}!`,
      { user, token }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/logout
 * @desc    Clear auth cookie & log out
 * @access  Private / Authenticated
 */
const logout = async (req, res) => {
  clearTokenCookie(res);
  return successResponse(res, 200, 'Logged out successfully');
};

/**
 * @route   GET /api/auth/me
 * @desc    Get currently authenticated user details
 * @access  Private / Authenticated
 */
const getCurrentUser = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user._id);
    return successResponse(res, 200, 'User profile retrieved successfully', user);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/auth/change-password
 * @desc    Change password (used for initial password change and profile password updates)
 * @access  Private / Authenticated
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const updatedUser = await authService.changePassword(
      req.user._id,
      currentPassword,
      newPassword
    );
    return successResponse(res, 200, 'Password updated successfully', {
      ...updatedUser,
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/auth/oauth/providers
 * @desc    Return which OAuth providers are configured on the backend
 * @access  Public
 */
const getOAuthProviders = async (req, res) => {
  return successResponse(
    res,
    200,
    'OAuth providers retrieved',
    oauthService.getEnabledProviders()
  );
};

/**
 * @route   GET /api/auth/oauth/:provider
 * @desc    Initiate OAuth 2.0 redirect flow (Google)
 * @access  Public
 */
const initiateOAuth = async (req, res) => {
  const { provider } = req.params;
  const clientBase = (CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');

  try {
    const { url, statePayload } = oauthService.buildAuthorizationRequest(provider);
    const isProduction = isCrossSiteHttps();

    res.cookie(OAUTH_STATE_COOKIE, JSON.stringify(statePayload), {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      maxAge: 10 * 60 * 1000
    });

    return res.redirect(url);
  } catch (error) {
    return res.redirect(
      `${clientBase}/login?oauth_error=${encodeURIComponent(
        error.message || 'Unable to start OAuth sign-in'
      )}`
    );
  }
};

/**
 * @route   POST /api/auth/oauth/:provider/init
 * @desc    Generate OAuth authorization URL redirecting back to frontend /oauth/callback
 * @access  Public
 */
const initFrontendOAuth = async (req, res, next) => {
  try {
    const { provider } = req.params;
    const { redirectUri } = req.body;
    const isProduction = isCrossSiteHttps();

    const { url, txToken } = oauthService.buildFrontendTransaction(provider, redirectUri);

    res.cookie(OAUTH_STATE_COOKIE, txToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      maxAge: 10 * 60 * 1000
    });

    return successResponse(res, 200, 'OAuth URL generated', { url, txToken });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/oauth/:provider/exchange
 * @desc    Exchange authorization code received on frontend /oauth/callback for CIVIX JWT cookie
 * @access  Public
 */
const exchangeFrontendOAuth = async (req, res, next) => {
  const isProduction = NODE_ENV === 'production';
  const cookieTx = req.cookies?.[OAUTH_STATE_COOKIE];

  res.clearCookie(OAUTH_STATE_COOKIE, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax'
  });

  try {
    const { provider } = req.params;
    const { code, state, redirectUri, txToken } = req.body;
    const activeTx = cookieTx || txToken;

    const verified = oauthService.verifyFrontendTransaction(
      activeTx,
      state,
      redirectUri,
      provider
    );
    if (!verified) {
      const error = new Error('Invalid or expired OAuth session state. Please try signing in again.');
      error.statusCode = 401;
      throw error;
    }

    if (!code) {
      const error = new Error('Missing authorization code from OAuth provider.');
      error.statusCode = 400;
      throw error;
    }

    const oauthProfile = await oauthService.exchangeCodeForProfile(
      provider,
      String(code),
      verified.codeVerifier,
      verified.redirectUri
    );

    const { user, token } = await authService.loginWithOAuth(oauthProfile);
    sendTokenCookie(res, token);

    return successResponse(res, 200, `Welcome to CIVIX, ${user.name}!`, { user });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/auth/oauth/:provider/callback
 * @desc    Handle OAuth 2.0 provider callback, verify state, issue JWT cookie
 * @access  Public
 */
const handleOAuthCallback = async (req, res) => {
  const { provider } = req.params;
  const { code, state, error: oauthError, error_description: errorDescription } = req.query;
  const clientBase = (CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
  const isProduction = NODE_ENV === 'production';

  const stateCookie = req.cookies?.[OAUTH_STATE_COOKIE];
  res.clearCookie(OAUTH_STATE_COOKIE, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax'
  });

  try {
    if (oauthError) {
      throw new Error(errorDescription || 'Authorization was cancelled or denied.');
    }

    const verifiedState = oauthService.verifyState(stateCookie, state, provider);
    if (!verifiedState) {
      throw new Error('Invalid or expired OAuth session state. Please try signing in again.');
    }

    if (!code) {
      throw new Error('Missing authorization code from OAuth provider.');
    }

    const oauthProfile = await oauthService.exchangeCodeForProfile(
      provider,
      String(code),
      verifiedState.codeVerifier
    );

    const { token } = await authService.loginWithOAuth(oauthProfile);
    sendTokenCookie(res, token);

    return res.redirect(`${clientBase}/oauth/callback`);
  } catch (error) {
    return res.redirect(
      `${clientBase}/login?oauth_error=${encodeURIComponent(
        error.message || 'OAuth authentication failed. Please try again.'
      )}`
    );
  }
};

module.exports = {
  register,
  login,
  logout,
  getCurrentUser,
  changePassword,
  getOAuthProviders,
  initiateOAuth,
  handleOAuthCallback,
  initFrontendOAuth,
  exchangeFrontendOAuth
};
