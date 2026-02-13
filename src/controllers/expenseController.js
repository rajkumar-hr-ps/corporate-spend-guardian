const expenseStore = require('../models/expenseStore');
const complianceService = require('../services/complianceService');
const budgetService = require('../services/budgetService');

function createExpense(req, res) {
  try {
    const { amount, categoryCode, department, submittedBy, description } = req.body;

    const complianceStatus = complianceService.evaluateCompliance(amount);

    const expenseData = {
      amount: parseFloat(amount),
      categoryCode: categoryCode.toUpperCase().trim(),
      department: department.toUpperCase().trim(),
      submittedBy: submittedBy.trim(),
      description: description || '',
      status: complianceStatus,
      createdAt: new Date().toISOString()
    };

    const createdExpense = expenseStore.create(expenseData);

    budgetService.addSpending(createdExpense.department, createdExpense.amount);

    return res.status(201).json({ data: createdExpense });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create expense: ' + err.message });
  }
}

function listExpenses(req, res) {
  try {
    const { department, status } = req.query;

    const filters = {};
    if (department && department.trim() !== '') {
      filters.department = department.toUpperCase().trim();
    }
    if (status && status.trim() !== '') {
      filters.status = status.trim().toLowerCase();
    }

    const expenses = expenseStore.findAll(filters);

    return res.status(200).json({ data: expenses });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve expenses: ' + err.message });
  }
}

function getExpenseById(req, res) {
  try {
    const { id } = req.params;
    const expense = expenseStore.findById(id);

    if (!expense) {
      return res.status(404).json({ error: 'Resource not found' });
    }

    return res.status(200).json({ data: expense });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve expense: ' + err.message });
  }
}

function getDepartmentBudget(req, res) {
  try {
    const deptCode = req.params.deptCode.toUpperCase().trim();

    const budgetInfo = budgetService.getBudget(deptCode);

    if (!budgetInfo) {
      return res.status(404).json({ error: 'Resource not found' });
    }

    return res.status(200).json({ data: budgetInfo });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve budget: ' + err.message });
  }
}

module.exports = {
  createExpense,
  listExpenses,
  getExpenseById,
  getDepartmentBudget
};
