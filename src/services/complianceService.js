const THRESHOLD_LOW = 500;
const THRESHOLD_HIGH = 5000;

const STATUS_AUTO_APPROVED = 'auto_approved';
const STATUS_PENDING_REVIEW = 'pending_review';
const STATUS_ESCALATED = 'escalated';

function evaluateCompliance(amount) {
  const numericAmount = parseFloat(amount);

  if (isNaN(numericAmount)) {
    throw new Error('Invalid amount for compliance evaluation');
  }

  if (numericAmount < THRESHOLD_LOW) {
    return STATUS_AUTO_APPROVED;
  }

  if (numericAmount <= THRESHOLD_HIGH) {
    return STATUS_PENDING_REVIEW;
  }

  return STATUS_ESCALATED;
}

function getThresholds() {
  return {
    low: THRESHOLD_LOW,
    high: THRESHOLD_HIGH,
    statuses: {
      autoApproved: STATUS_AUTO_APPROVED,
      pendingReview: STATUS_PENDING_REVIEW,
      escalated: STATUS_ESCALATED
    }
  };
}

function isValidStatus(status) {
  const validStatuses = [STATUS_AUTO_APPROVED, STATUS_PENDING_REVIEW, STATUS_ESCALATED];
  return validStatuses.includes(status);
}

module.exports = {
  evaluateCompliance,
  getThresholds,
  isValidStatus
};
