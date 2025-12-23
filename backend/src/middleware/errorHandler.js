/**
 * Comprehensive error handling middleware
 * Handles validation errors, not found errors, and internal server errors
 * with proper HTTP status codes and consistent response format
 */

const ApiResponse = require('../utils/responses');
const logger = require('../utils/logger');
const { ValidationError } = require('../utils/validators');

const errorHandler = (error, req, res, next) => {
  // Log error with context
  logger.logError(error, req, 'errorHandler middleware');

  // Handle validation errors
  if (error instanceof ValidationError) {
    return ApiResponse.validation(res, error.message);
  }

  // Handle not found errors
  if (error.status === 404 || error.name === 'NotFoundError') {
    return ApiResponse.notFound(res, error.resource || 'Resource');
  }

  // Handle duplicate/conflict errors
  if (error.code === 11000 || error.status === 409) {
    return ApiResponse.conflict(res, 'Resource already exists or conflicts with existing data');
  }

  // Handle JWT/authentication errors
  if (error.name === 'JsonWebTokenError' || error.name === 'UnauthorizedError') {
    return ApiResponse.unauthorized(res, 'Invalid or expired token');
  }

  // Handle Mongoose validation errors
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors)
      .map(err => err.message)
      .join(', ');
    return ApiResponse.validation(res, 'Validation failed: ' + messages);
  }

  // Handle Mongoose cast errors
  if (error.name === 'CastError') {
    return ApiResponse.validation(res, `Invalid ${error.path}: ${error.value}`);
  }

  // Default internal server error
  const statusCode = error.status || error.statusCode || 500;
  const message = process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : error.message || 'Internal server error';

  ApiResponse.error(res, message, statusCode, {
    errorName: error.name,
    path: req.path,
    method: req.method
  });
};

module.exports = errorHandler;
