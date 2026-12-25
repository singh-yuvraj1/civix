const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const {
  SERVER_URL,
  JWT_SECRET,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_CALLBACK_URL
} = require('../config/env');
const { isAllowedOrigin } = require('../utils/originHelper');

const OAUTH_STATE_COOKIE = 'civix_oauth_state';

const PROVIDER_DEFS = {
  google: {
    label: 'Google',
    getClientId: () => GOOGLE_CLIENT_ID,
    getClientSecret: () => GOOGLE_CLIENT_SECRET,
    getCallbackUrl: () =>
      GOOGLE_CALLBACK_URL || `${SERVER_URL.replace(/\/$/, '')}/api/auth/oauth/google/callback`,
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scope: 'openid email profile',
    usesPkce: true
  }
};

class OAuthService {
  getSupportedProviders() {
    return Object.keys(PROVIDER_DEFS);
  }

  getEnabledProviders() {
    return {
      google: Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET)
    };
  }

  getProviderConfig(provider) {
    const def = PROVIDER_DEFS[provider];
    if (!def) {
      const error = new Error(`Unsupported OAuth provider: ${provider}`);
      error.statusCode = 400;
      throw error;
    }

    const clientId = def.getClientId();
    const clientSecret = def.getClientSecret();
    const callbackUrl = def.getCallbackUrl();

    if (!clientId || !clientSecret) {
      const envPrefix = provider.toUpperCase();
      const error = new Error(
        `${def.label} OAuth is not configured yet. Set ${envPrefix}_CLIENT_ID and ${envPrefix}_CLIENT_SECRET in server/.env.`
      );
      error.statusCode = 503;
      throw error;
    }

    return {
      ...def,
      provider,
      clientId,
      clientSecret,
      callbackUrl
    };
  }

  validateRedirectUri(redirectUri) {
    let parsed;
    try {
      parsed = new URL(redirectUri);
    } catch {
      const error = new Error('Invalid OAuth redirect URI');
      error.statusCode = 400;
      throw error;
    }

    const origin = parsed.origin;
    if (!isAllowedOrigin(origin) || parsed.pathname !== '/oauth/callback') {
      const error = new Error('Untrusted OAuth redirect URI origin');
      error.statusCode = 400;
      throw error;
    }

    return `${origin}/oauth/callback`;
  }

  buildAuthorizationRequest(provider, overrideRedirectUri = null) {
    const config = this.getProviderConfig(provider);
    const state = crypto.randomBytes(24).toString('hex');
    const codeVerifier = crypto.randomBytes(32).toString('base64url');
    const codeChallenge = crypto
      .createHash('sha256')
      .update(codeVerifier)
      .digest('base64url');

    const redirectUri = overrideRedirectUri
      ? this.validateRedirectUri(overrideRedirectUri)
      : config.callbackUrl;

    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: config.scope,
      state,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
      access_type: 'online',
      prompt: 'select_account'
    });

    return {
      url: `${config.authUrl}?${params.toString()}`,
      redirectUri,
      statePayload: {
        provider,
        state,
        codeVerifier,
        redirectUri
      }
    };
  }

  buildFrontendTransaction(provider, redirectUri) {
    const { url, statePayload } = this.buildAuthorizationRequest(provider, redirectUri);
    const txToken = jwt.sign(
      {
        typ: 'oauth_tx',
        provider,
        state: statePayload.state,
        codeVerifier: statePayload.codeVerifier,
        redirectUri: statePayload.redirectUri
      },
      JWT_SECRET,
      { expiresIn: '10m' }
    );

    return {
      url,
      txToken
    };
  }

  verifyFrontendTransaction(txToken, receivedState, receivedRedirectUri, provider) {
    if (!txToken || !receivedState || !receivedRedirectUri) {
      return null;
    }

    try {
      const decoded = jwt.verify(txToken, JWT_SECRET);
      if (
        decoded.typ !== 'oauth_tx' ||
        decoded.provider !== provider ||
        decoded.redirectUri !== receivedRedirectUri ||
        !decoded.state
      ) {
        return null;
      }

      const a = Buffer.from(String(decoded.state), 'utf8');
      const b = Buffer.from(String(receivedState), 'utf8');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return null;
      }

      return {
        codeVerifier: decoded.codeVerifier,
        redirectUri: decoded.redirectUri
      };
    } catch {
      return null;
    }
  }

  verifyState(expectedStateCookie, receivedState, provider) {
    if (!expectedStateCookie || !receivedState) return false;
    try {
      const parsed = JSON.parse(expectedStateCookie);
      if (parsed.provider !== provider || !parsed.state) return false;

      const a = Buffer.from(String(parsed.state), 'utf8');
      const b = Buffer.from(String(receivedState), 'utf8');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return false;
      }

      return parsed;
    } catch {
      return false;
    }
  }

  async exchangeCodeForProfile(provider, code, codeVerifier, overrideRedirectUri = null) {
    const config = this.getProviderConfig(provider);

    if (provider === 'google') {
      return this._fetchGoogleProfile(config, code, codeVerifier, overrideRedirectUri);
    }

    const error = new Error(`Unsupported OAuth provider: ${provider}`);
    error.statusCode = 400;
    throw error;
  }

  async _fetchGoogleProfile(config, code, codeVerifier, overrideRedirectUri = null) {
    const body = new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: overrideRedirectUri || config.callbackUrl,
      grant_type: 'authorization_code'
    });
    if (codeVerifier) {
      body.set('code_verifier', codeVerifier);
    }

    const tokenRes = await fetch(config.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    });
    const tokenData = await tokenRes.json().catch(() => ({}));

    if (!tokenRes.ok || !tokenData.access_token) {
      const error = new Error(tokenData.error_description || 'Failed to exchange Google authorization code');
      error.statusCode = 401;
      throw error;
    }

    const userRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const profile = await userRes.json().catch(() => ({}));

    if (!userRes.ok || !profile.sub || !profile.email) {
      const error = new Error('Unable to retrieve verified Google account email');
      error.statusCode = 401;
      throw error;
    }

    if (profile.email_verified === false) {
      const error = new Error('Your Google email address must be verified before signing in');
      error.statusCode = 403;
      throw error;
    }

    return {
      provider: 'google',
      providerId: String(profile.sub),
      name: (profile.name || profile.given_name || profile.email.split('@')[0]).trim(),
      email: profile.email.toLowerCase().trim(),
      avatar: profile.picture || null
    };
  }
}

module.exports = {
  oauthService: new OAuthService(),
  OAUTH_STATE_COOKIE
};
