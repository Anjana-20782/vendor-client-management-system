import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import logger from '../utils/logger.js';

// 1. Verify access token from headers
export const authenticate = async (req, res, next) => {
  try {
    let token = null;
    
    // Check Authorization header for Bearer token
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ status: 'error', message: 'Access Denied: Authentication token required' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'your_super_secret_access_key_change_me_in_production');
    
    // Fetch user and verify they are still active
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ status: 'error', message: 'Access Denied: User no longer exists' });
    }

    if (user.status !== 'active') {
      return res.status(401).json({ status: 'error', message: 'Access Denied: Account is deactivated' });
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    logger.warn(`JWT Verification Failed: ${error.message}`);
    // Pass to global error middleware to format JSON response
    next(error);
  }
};

// 2. Authorize roles (Role-Based Access Control)
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: `Forbidden: Access restricted to roles: [${allowedRoles.join(', ')}]`
      });
    }
    next();
  };
};

// 3. Inject scoping filters (Ownership Scoping Middlewares)
export const injectScopeFilter = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ status: 'error', message: 'User must be authenticated for scoped operations' });
  }

  const { role, id } = req.user;
  req.scope = {};

  if (role === 'superadmin') {
    // Super Admin has global scope
    req.scope.filter = {};
  } else if (role === 'admin') {
    // Admin scope: Can only view vendors they created, and clients belonging to those vendors
    req.scope.filter = {
      $or: [
        { createdBy: id }, // For user queries (Vendors)
        { adminId: id }   // For client queries (Clients)
      ]
    };
    // Separate explicit fields for convenience in controllers
    req.scope.adminId = id;
  } else if (role === 'vendor') {
    // Vendor scope: Can only view clients they manage
    req.scope.filter = { vendorId: id };
    req.scope.vendorId = id;
  }

  next();
};
