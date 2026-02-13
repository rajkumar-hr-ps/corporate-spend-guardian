const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const { validateExpenseSubmission } = require('../middleware/validationMiddleware');

router.post('/expenses', validateExpenseSubmission, expenseController.createExpense);

router.get('/expenses', expenseController.listExpenses);

router.get('/expenses/:id', expenseController.getExpenseById);

router.get('/departments/:deptCode/budget', expenseController.getDepartmentBudget);

module.exports = router;
