import logger from '../utils/logger.js';

const errorHandler = (err, req, res, next) => {
  logger.error(`${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || null;

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Failed';
    errors = Object.values(err.errors).map(e => ({ field: e.path, message: e.message }));
  }

  // Handle Mongoose duplicate key errors (e.g. unique email restriction)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `Conflict: ${field} already exists`;
    errors = [{ field, message: `${field} is already in use.` }];
  }

  // Handle invalid JWT tokens
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Access Denied: Invalid signature';
  }

  // Handle expired JWT tokens
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Access Denied: Session expired';
  }

  res.status(statusCode).json({
    status: 'error',
    statusCode,
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

export default errorHandler;
