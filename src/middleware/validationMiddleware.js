const VALID_CATEGORY_CODES = ['TRAVEL', 'SUPPLIES', 'SOFTWARE', 'EQUIPMENT', 'MEALS'];

function isValidCategoryCode(code) {
  if (!code || typeof code !== 'string') {
    return false;
  }
  return VALID_CATEGORY_CODES.includes(code.toUpperCase().trim());
}

function isPositiveNumber(value) {
  if (value === null || value === undefined || value === '') {
    return false;
  }
  const num = parseFloat(value);
  return !isNaN(num) && isFinite(num) && num > 0;
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateExpenseSubmission(req, res, next) {
  const { amount, categoryCode, department, submittedBy } = req.body;
  const errors = [];

  if (!isNonEmptyString(department)) {
    errors.push('department is required and must be a non-empty string');
  }

  if (!isNonEmptyString(submittedBy)) {
    errors.push('submittedBy is required and must be a non-empty string');
  }

  if (amount === null || amount === undefined || amount === '') {
    errors.push('amount is required');
  } else if (!isPositiveNumber(amount)) {
    errors.push('amount must be a positive number greater than zero');
  }

  if (!categoryCode || !isNonEmptyString(String(categoryCode))) {
    errors.push('categoryCode is required and must be a non-empty string');
  } else if (!isValidCategoryCode(categoryCode)) {
    errors.push('categoryCode must be one of: TRAVEL, SUPPLIES, SOFTWARE, EQUIPMENT, MEALS');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      errors: errors
    });
  }

  next();
}

module.exports = {
  validateExpenseSubmission,
  isValidCategoryCode,
  isPositiveNumber,
  VALID_CATEGORY_CODES
};
