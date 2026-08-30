const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'educourse_jwt_secret_key_2026_super_secure';

/**
 * Authentication Middleware using JSON Web Tokens (JWT)
 * Checks for Authorization header: Bearer <token>
 */
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.header('Authorization') || req.headers['authorization'];

    if (!authHeader) {
      return res.status(401).json({
        status: 'error',
        message: 'Access denied. No authentication token provided.',
        data: null
      });
    }

    // Header must be in the format: Bearer <token>
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid authorization format. Format must be "Bearer <token>".',
        data: null
      });
    }

    const token = parts[1];

    // Verify token
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({
          status: 'error',
          message: 'Invalid or expired authentication token.',
          data: null
        });
      }

      // Attach decoded payload to req.user
      req.user = decoded;
      next();
    });
  } catch (error) {
    console.error('Auth Middleware Error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error during authentication.',
      error: error.message
    });
  }
};

module.exports = authMiddleware;
