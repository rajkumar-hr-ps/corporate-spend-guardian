let departments = {};

function initializeDepartments(deptBudgets) {
  departments = {};
  for (const [code, quarterlyBudget] of Object.entries(deptBudgets)) {
    const normalizedCode = code.toUpperCase().trim();
    departments[normalizedCode] = {
      deptCode: normalizedCode,
      quarterlyBudget: quarterlyBudget,
      totalSpent: 0
    };
  }
}

function addSpending(deptCode, amount) {
  const normalizedCode = deptCode.toUpperCase().trim();
  const numericAmount = parseFloat(amount);

  if (isNaN(numericAmount) || numericAmount <= 0) {
    throw new Error('Invalid spending amount');
  }

  if (!departments[normalizedCode]) {
    departments[normalizedCode] = {
      deptCode: normalizedCode,
      quarterlyBudget: 0,
      totalSpent: 0
    };
  }

  departments[normalizedCode].totalSpent += numericAmount;

  return departments[normalizedCode];
}

function getBudget(deptCode) {
  const normalizedCode = deptCode.toUpperCase().trim();
  const dept = departments[normalizedCode];

  if (!dept) {
    return null;
  }

  const remaining = dept.quarterlyBudget - dept.totalSpent;

  return {
    deptCode: dept.deptCode,
    quarterlyBudget: dept.quarterlyBudget,
    totalSpent: parseFloat(dept.totalSpent.toFixed(2)),
    remaining: parseFloat(remaining.toFixed(2))
  };
}

function resetAll() {
  for (const code of Object.keys(departments)) {
    departments[code].totalSpent = 0;
  }
}

function getDepartments() {
  return Object.keys(departments);
}

module.exports = {
  initializeDepartments,
  addSpending,
  getBudget,
  resetAll,
  getDepartments
};
