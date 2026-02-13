const { v4: uuidv4 } = require('uuid');

let expenses = [];

function create(expenseData) {
  const newExpense = {
    id: uuidv4(),
    amount: expenseData.amount,
    categoryCode: expenseData.categoryCode,
    department: expenseData.department,
    submittedBy: expenseData.submittedBy,
    description: expenseData.description || '',
    status: expenseData.status,
    createdAt: expenseData.createdAt || new Date().toISOString()
  };

  expenses.push(newExpense);

  return { ...newExpense };
}

function findAll(filters) {
  let results = expenses.slice();

  if (filters && filters.department) {
    const deptFilter = filters.department.toUpperCase().trim();
    results = results.filter(exp => exp.department === deptFilter);
  }

  if (filters && filters.status) {
    const statusFilter = filters.status.toLowerCase().trim();
    results = results.filter(exp => exp.status === statusFilter);
  }

  return results.map(exp => ({ ...exp }));
}

function findById(id) {
  const expense = expenses.find(exp => exp.id === id);
  if (!expense) {
    return null;
  }
  return { ...expense };
}

function count(filters) {
  return findAll(filters).length;
}

function clear() {
  expenses = [];
}

function getAll() {
  return expenses.map(exp => ({ ...exp }));
}

module.exports = {
  create,
  findAll,
  findById,
  count,
  clear,
  getAll
};
