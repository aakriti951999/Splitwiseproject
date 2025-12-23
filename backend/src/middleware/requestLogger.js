/**
 * Request logging middleware
 * Logs all incoming requests and outgoing responses with timing information
 */

const logger = require('../utils/logger');

const requestLogger = (req, res, next) => {
  const startTime = Date.now();

  // Log incoming request
  logger.logRequest(req);

  // Capture original send method
  const originalSend = res.send;

  // Override send method to log response
  res.send = function(data) {
    const duration = Date.now() - startTime;
    logger.logResponse(req, res.statusCode, duration);

    // Call original send
    res.send = originalSend;
    return res.send(data);
  };

  next();
};

module.exports = requestLogger;
