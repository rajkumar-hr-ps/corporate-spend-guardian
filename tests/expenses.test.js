const chai = require('chai');
const { expect } = chai;
const request = require('supertest');
const app = require('../src/index');
const expenseStore = require('../src/models/expenseStore');
const budgetService = require('../src/services/budgetService');
const { buildExpensePayload, randomAmount, randomString, pickRandom, VALID_CATEGORIES } = require('./helpers/testFactory');

describe('Budget Planner API', function () {

  beforeEach(function () {
    expenseStore.clear();
    budgetService.initializeDepartments({
      ENG: 50000,
      MKT: 30000,
      OPS: 40000,
      HR: 25000,
      FIN: 35000
    });
  });

  it('should assign pending_review status when expense amount is exactly $500', async function () {
    const exactLow = 500;
    const payloadLow = buildExpensePayload({ amount: exactLow });
    const resLow = await request(app).post('/api/expenses').send(payloadLow);
    expect(resLow.status).to.equal(201);
    expect(resLow.body.data.status).to.equal('pending_review');
    expect(resLow.body.data.amount).to.equal(exactLow);

    const exactHigh = 5000;
    const payloadHigh = buildExpensePayload({ amount: exactHigh });
    const resHigh = await request(app).post('/api/expenses').send(payloadHigh);
    expect(resHigh.status).to.equal(201);
    expect(resHigh.body.data.status).to.equal('pending_review');
    expect(resHigh.body.data.amount).to.equal(exactHigh);

    const belowThreshold = 499.99;
    const payloadBelow = buildExpensePayload({ amount: belowThreshold });
    const resBelow = await request(app).post('/api/expenses').send(payloadBelow);
    expect(resBelow.status).to.equal(201);
    expect(resBelow.body.data.status).to.equal('auto_approved');
    expect(resBelow.body.data.amount).to.equal(belowThreshold);

    const aboveThreshold = 5000.01;
    const payloadAbove = buildExpensePayload({ amount: aboveThreshold });
    const resAbove = await request(app).post('/api/expenses').send(payloadAbove);
    expect(resAbove.status).to.equal(201);
    expect(resAbove.body.data.status).to.equal('escalated');
    expect(resAbove.body.data.amount).to.equal(aboveThreshold);

    const randomMid = randomAmount(500, 5000);
    const payloadMid = buildExpensePayload({ amount: randomMid });
    const resMid = await request(app).post('/api/expenses').send(payloadMid);
    expect(resMid.status).to.equal(201);
    expect(resMid.body.data.status).to.equal('pending_review');
  });

  it('should reject expense with negative amount or invalid category code', async function () {
    const negativeAmount = -(randomAmount(1, 1000));
    const payloadNeg = buildExpensePayload({ amount: negativeAmount });
    const resNeg = await request(app).post('/api/expenses').send(payloadNeg);
    expect(resNeg.status).to.equal(400);
    expect(resNeg.body).to.have.property('error');
    expect(resNeg.body).to.have.property('errors');
    expect(resNeg.body.errors).to.be.an('array');
    const amountErrors = resNeg.body.errors.filter(function (e) {
      return e.toLowerCase().includes('amount');
    });
    expect(amountErrors.length).to.be.greaterThan(0);

    const invalidCodes = ['FOOD', 'MISC', 'RENT', 'PARTY', 'XYZ_' + randomString(3).toUpperCase()];
    const invalidCode = pickRandom(invalidCodes);
    const payloadBadCat = buildExpensePayload({ categoryCode: invalidCode });
    const resBadCat = await request(app).post('/api/expenses').send(payloadBadCat);
    expect(resBadCat.status).to.equal(400);
    expect(resBadCat.body).to.have.property('error');
    expect(resBadCat.body).to.have.property('errors');
    expect(resBadCat.body.errors).to.be.an('array');
    const catErrors = resBadCat.body.errors.filter(function (e) {
      return e.toLowerCase().includes('categorycode') || e.toLowerCase().includes('category');
    });
    expect(catErrors.length).to.be.greaterThan(0);

    const payloadBoth = buildExpensePayload({ amount: -50, categoryCode: 'INVALID_' + randomString(3) });
    const resBoth = await request(app).post('/api/expenses').send(payloadBoth);
    expect(resBoth.status).to.equal(400);
    expect(resBoth.body.errors.length).to.be.at.least(2);
  });

  it('should filter expenses by department query parameter', async function () {
    const engCategory = pickRandom(VALID_CATEGORIES);
    const mktCategory = pickRandom(VALID_CATEGORIES);

    const engCount = 2 + Math.floor(Math.random() * 3);
    const mktCount = 1 + Math.floor(Math.random() * 3);

    const engExpenses = [];
    for (let i = 0; i < engCount; i++) {
      const payload = buildExpensePayload({ department: 'ENG', categoryCode: engCategory });
      const res = await request(app).post('/api/expenses').send(payload);
      expect(res.status).to.equal(201);
      engExpenses.push(res.body.data);
    }

    const mktExpenses = [];
    for (let i = 0; i < mktCount; i++) {
      const payload = buildExpensePayload({ department: 'MKT', categoryCode: mktCategory });
      const res = await request(app).post('/api/expenses').send(payload);
      expect(res.status).to.equal(201);
      mktExpenses.push(res.body.data);
    }

    const resEng = await request(app).get('/api/expenses?department=ENG');
    expect(resEng.status).to.equal(200);
    expect(resEng.body.data).to.be.an('array');
    expect(resEng.body.data.length).to.equal(engCount);
    resEng.body.data.forEach(function (exp) {
      expect(exp.department).to.equal('ENG');
    });

    const engIds = engExpenses.map(function (e) { return e.id; }).sort();
    const returnedEngIds = resEng.body.data.map(function (e) { return e.id; }).sort();
    expect(returnedEngIds).to.deep.equal(engIds);

    const resMkt = await request(app).get('/api/expenses?department=MKT');
    expect(resMkt.status).to.equal(200);
    expect(resMkt.body.data).to.be.an('array');
    expect(resMkt.body.data.length).to.equal(mktCount);
    resMkt.body.data.forEach(function (exp) {
      expect(exp.department).to.equal('MKT');
    });
  });

  it('should accumulate department spending and reflect correct remaining budget', async function () {
    const deptCode = 'OPS';
    const quarterlyBudget = 40000;

    const numExpenses = 2 + Math.floor(Math.random() * 4);
    const amounts = [];
    for (let i = 0; i < numExpenses; i++) {
      const amt = randomAmount(100, 2000);
      amounts.push(amt);
    }

    for (let i = 0; i < amounts.length; i++) {
      const payload = buildExpensePayload({ department: deptCode, amount: amounts[i] });
      const res = await request(app).post('/api/expenses').send(payload);
      expect(res.status).to.equal(201);
    }

    const expectedTotalSpent = parseFloat(amounts.reduce(function (sum, a) { return sum + a; }, 0).toFixed(2));
    const expectedRemaining = parseFloat((quarterlyBudget - expectedTotalSpent).toFixed(2));

    const resBudget = await request(app).get('/api/departments/' + deptCode + '/budget');
    expect(resBudget.status).to.equal(200);
    expect(resBudget.body.data).to.have.property('deptCode', deptCode);
    expect(resBudget.body.data).to.have.property('quarterlyBudget', quarterlyBudget);
    expect(resBudget.body.data.totalSpent).to.be.closeTo(expectedTotalSpent, 0.01);
    expect(resBudget.body.data.remaining).to.be.closeTo(expectedRemaining, 0.01);
  });

});
