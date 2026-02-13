const VALID_CATEGORIES = ['TRAVEL', 'SUPPLIES', 'SOFTWARE', 'EQUIPMENT', 'MEALS'];
const VALID_DEPARTMENTS = ['ENG', 'MKT', 'OPS', 'HR', 'FIN'];

function randomString(length) {
  const chars = 'abcdefghijklmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function randomAmount(min, max) {
  const val = min + Math.random() * (max - min);
  return parseFloat(val.toFixed(2));
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildExpensePayload(overrides) {
  const defaults = {
    amount: randomAmount(10, 400),
    categoryCode: pickRandom(VALID_CATEGORIES),
    department: pickRandom(VALID_DEPARTMENTS),
    submittedBy: 'user_' + randomString(6),
    description: 'Test expense ' + randomString(8)
  };
  return Object.assign({}, defaults, overrides);
}

module.exports = {
  randomString,
  randomAmount,
  pickRandom,
  buildExpensePayload,
  VALID_CATEGORIES,
  VALID_DEPARTMENTS
};
