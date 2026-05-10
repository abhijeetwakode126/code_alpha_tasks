/**
 * AppError — operational error with an HTTP status code.
 * Throw this anywhere in the app instead of plain new Error().
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

/**
 * Global Express error-handling middleware.
 * Must be registered LAST in app.js (after all routes).
 */
const errorHandler = (err, _req, res, _next) => {
  console.error('[Error]', err.message);

  // Mongoose field validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join('. ') });
  }

  // MongoDB duplicate key (e.g. duplicate email)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `${field} already exists`,
    });
  }

  // Multer file upload error
  if (err.name === 'MulterError') {
    return res.status(400).json({ success: false, message: err.message });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res
      .status(401)
      .json({ success: false, message: 'Invalid or expired token' });
  }

  // Operational errors thrown via AppError
  const status  = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Internal server error';

  res.status(status).json({ success: false, message });
};

module.exports = { errorHandler, AppError };