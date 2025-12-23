/**
 * Input validators for API requests
 * Centralizes all validation logic for consistency and reusability
 */

class ValidationError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = statusCode;
  }
}

const validators = {
  /**
   * Validate required fields
   */
  requireFields: function(obj, fields, context = '') {
    const missing = fields.filter(field => !obj[field]);
    if (missing.length > 0) {
      throw new ValidationError(
        `${context} Missing required fields: ${missing.join(', ')}`
      );
    }
  },

  /**
   * Validate email format
   */
  validateEmail: function(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new ValidationError('Invalid email format');
    }
  },

  /**
   * Validate string not empty
   */
  validateNonEmptyString: function(str, fieldName = 'String') {
    if (!str || typeof str !== 'string' || str.trim().length === 0) {
      throw new ValidationError(`${fieldName} cannot be empty`);
    }
  },

  /**
   * Validate positive number
   */
  validatePositiveNumber: function(num, fieldName = 'Number') {
    if (typeof num !== 'number' || num <= 0) {
      throw new ValidationError(`${fieldName} must be a positive number`);
    }
  },

  /**
   * Validate non-negative number
   */
  validateNonNegativeNumber: function(num, fieldName = 'Number') {
    if (typeof num !== 'number' || num < 0) {
      throw new ValidationError(`${fieldName} must be a non-negative number`);
    }
  },

  /**
   * Validate array not empty
   */
  validateNonEmptyArray: function(arr, fieldName = 'Array') {
    if (!Array.isArray(arr) || arr.length === 0) {
      throw new ValidationError(`${fieldName} cannot be empty`);
    }
  },

  /**
   * Validate MongoDB ObjectId format
   */
  validateObjectId: function(id, fieldName = 'ID') {
    if (!id || typeof id !== 'string' || !id.match(/^[a-f\d]{24}$/i)) {
      throw new ValidationError(`${fieldName} must be a valid ID`);
    }
  },

  /**
   * Validate split type
   */
  validateSplitType: function(type) {
    const validTypes = ['EQUAL', 'EXACT', 'PERCENTAGE'];
    if (!validTypes.includes(type)) {
      throw new ValidationError(
        `Invalid split type. Must be one of: ${validTypes.join(', ')}`
      );
    }
  },

  /**
   * Validate expense splits
   */
  validateSplits: function(splits, splitType, totalAmount) {
    this.validateNonEmptyArray(splits, 'Splits');

    if (splitType === 'EXACT') {
      const sum = splits.reduce((acc, split) => acc + (split.amount || 0), 0);
      if (Math.abs(sum - totalAmount) > 0.01) {
        throw new ValidationError(
          `Split amounts must sum to total amount (total: $${totalAmount}, sum: $${sum.toFixed(2)})`
        );
      }
    } else if (splitType === 'PERCENTAGE') {
      const sum = splits.reduce((acc, split) => acc + (split.percentage || 0), 0);
      if (Math.abs(sum - 100) > 0.01) {
        throw new ValidationError(
          `Split percentages must sum to 100% (got ${sum.toFixed(2)}%)`
        );
      }
    }
  },

  /**
   * Sanitize object - remove dangerous properties
   */
  sanitizeObject: function(obj, allowedFields) {
    const sanitized = {};
    allowedFields.forEach(field => {
      if (field in obj) {
        sanitized[field] = obj[field];
      }
    });
    return sanitized;
  },

  /**
   * Validate and sanitize user input
   */
  validateUserInput: function(data) {
    const { name, email } = data;
    
    this.validateNonEmptyString(name, 'Name');
    this.validateEmail(email);
    
    return {
      name: name.trim(),
      email: email.trim().toLowerCase()
    };
  },

  /**
   * Validate and sanitize group input
   */
  validateGroupInput: function(data) {
    const { name, description } = data;
    
    this.validateNonEmptyString(name, 'Group name');
    
    return {
      name: name.trim(),
      description: (description || '').trim()
    };
  },

  /**
   * Validate and sanitize expense input
   */
  validateExpenseInput: function(data) {
    const { description, amount, paidBy, splitType, groupId } = data;
    
    this.validateNonEmptyString(description, 'Description');
    this.validatePositiveNumber(amount, 'Amount');
    this.requireFields(data, ['paidBy', 'splitType', 'groupId'], 'Expense');
    this.validateSplitType(splitType);
    
    return {
      description: description.trim(),
      amount: parseFloat(amount),
      paidBy,
      splitType,
      groupId
    };
  }
};

module.exports = { validators, ValidationError };
