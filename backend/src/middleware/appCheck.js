import admin from '../config/firebaseAdmin.js';

/**
 * Middleware to verify App Check tokens
 * App Check tokens are sent in the X-Firebase-AppCheck header
 */
export const verifyAppCheck = async (req, res, next) => {
  try {
    const appCheckToken = req.header('X-Firebase-AppCheck');

    if (!appCheckToken) {
      return res.status(401).json({
        message: 'App Check token is required',
      });
    }

    // Verify the App Check token
    const appCheckClaims = await admin.appCheck().verifyToken(appCheckToken);

    // Attach App Check claims to request for use in route handlers
    req.appCheckClaims = appCheckClaims;

    next();
  } catch (error) {
    console.error('App Check verification failed:', error);
    return res.status(401).json({
      message: 'Invalid App Check token',
    });
  }
};

