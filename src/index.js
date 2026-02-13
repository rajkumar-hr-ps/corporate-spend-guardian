const express = require('express');
const cors = require('cors');
const expenseRoutes = require('./routes/expenseRoutes');
const budgetService = require('./services/budgetService');

const app = express();

app.use(cors());
app.use(express.json());

budgetService.initializeDepartments({
  ENG: 50000,
  MKT: 30000,
  OPS: 40000,
  HR: 25000,
  FIN: 35000
});

app.use('/api', expenseRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Resource not found' });
});

app.use((err, req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  res.status(statusCode).json({ error: message });
});

const PORT = process.env.PORT || 3000;

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Budget Planner API running on port ${PORT}`);
  });
}

module.exports = app;
