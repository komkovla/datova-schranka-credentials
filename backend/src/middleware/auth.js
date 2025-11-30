import admin from '../config/firebaseAdmin.js';

/**
 * Middleware to verify Firebase ID tokens
 * ID tokens are sent in the Authorization header as Bearer token
 */
export const verifyAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Authorization token is required',
      });
    }

    const idToken = authHeader.split('Bearer ')[1];

    // Verify the ID token
    const decodedToken = await admin.auth().verifyIdToken(idToken);

    // Attach user info to request for use in route handlers
    req.user = decodedToken;

    next();
  } catch (error) {
    console.error('Auth verification failed:', error);
    return res.status(401).json({
      message: 'Invalid or expired token',
    });
  }
};

