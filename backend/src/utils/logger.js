/**
 * Request and error logging utility
 * Provides structured logging for debugging and monitoring
 */

const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logsDir = path.join(__dirname, '../../logs');
    this.ensureLogsDir();
  }

  ensureLogsDir() {
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
    }
  }

  getTimestamp() {
    return new Date().toISOString();
  }

  getLogFileName() {
    const date = new Date().toISOString().split('T')[0];
    return path.join(this.logsDir, `${date}.log`);
  }

  writeLog(level, message, data = null) {
    const logEntry = {
      timestamp: this.getTimestamp(),
      level,
      message,
      ...(data && { data })
    };

    const logString = JSON.stringify(logEntry) + '\n';

    // Always log to console in development
    if (process.env.NODE_ENV !== 'production') {
      const colors = {
        INFO: '\x1b[36m',
        WARN: '\x1b[33m',
        ERROR: '\x1b[31m',
        RESET: '\x1b[0m'
      };
      console.log(
        `${colors[level] || ''}[${level}] ${message}${colors.RESET}`,
        data ? data : ''
      );
    }

    // Write to log file
    try {
      fs.appendFileSync(this.getLogFileName(), logString);
    } catch (err) {
      console.error('Failed to write to log file:', err);
    }
  }

  info(message, data = null) {
    this.writeLog('INFO', message, data);
  }

  warn(message, data = null) {
    this.writeLog('WARN', message, data);
  }

  error(message, data = null) {
    this.writeLog('ERROR', message, data);
  }

  debug(message, data = null) {
    if (process.env.NODE_ENV !== 'production') {
      this.writeLog('DEBUG', message, data);
    }
  }

  /**
   * Log HTTP request
   */
  logRequest(req) {
    const data = {
      method: req.method,
      path: req.path,
      ip: req.ip,
      userAgent: req.get('user-agent')
    };
    this.info(`${req.method} ${req.path}`, data);
  }

  /**
   * Log HTTP response
   */
  logResponse(req, statusCode, duration) {
    const data = {
      method: req.method,
      path: req.path,
      statusCode,
      durationMs: duration
    };
    this.info(`${req.method} ${req.path} ${statusCode}`, data);
  }

  /**
   * Log error with context
   */
  logError(err, req = null, context = '') {
    const data = {
      name: err.name,
      message: err.message,
      stack: err.stack,
      ...(req && {
        method: req.method,
        path: req.path,
        ip: req.ip
      }),
      context
    };
    this.error(`Error: ${err.message}`, data);
  }
}

module.exports = new Logger();
