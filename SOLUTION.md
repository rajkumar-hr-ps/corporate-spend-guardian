# Solution Guide — Budget Compliance Expense Tracker

## Challenge Summary

| ID       | Type | File                                    | Test                                                                       | Description                                                              |
|----------|------|-----------------------------------------|---------------------------------------------------------------------------|--------------------------------------------------------------------------|
| CHAL-001 | Bug  | src/services/complianceService.js       | should assign pending_review status when expense amount is exactly $500   | Compliance threshold uses strict < instead of <= for $5000 boundary       |
| CHAL-002 | Bug  | src/middleware/validationMiddleware.js  | should reject expense with negative amount or invalid category code       | Category code validation function exists but is never called              |
| CHAL-003 | Bug  | src/controllers/expenseController.js    | should filter expenses by department query parameter                      | Department filter parameter not passed to store's findAll() method        |
| CHAL-004 | Bug  | src/controllers/expenseController.js    | should accumulate department spending and reflect correct remaining budget | Budget service's addSpending() not called during expense creation         |

## Detailed Fix Descriptions

### CHAL-001: Compliance Threshold Boundary Error
**File:** `src/services/complianceService.js`  
**Layer:** Compliance Service  
**Complexity:** Easy (Boundary Condition)

**Problem:**  
The `determineStatus()` function uses a strict less-than comparison (`<`) for the high threshold boundary instead of less-than-or-equal (`<=`). This causes an expense of exactly $5000 to be incorrectly classified as `escalated` instead of `pending_review`.

**Original Code (Correct):**
```javascript
  if (numericAmount <= THRESHOLD_HIGH) {
    return STATUS_PENDING_REVIEW;
  }
```

**Buggy Code (Current):**
```javascript
  if (numericAmount < THRESHOLD_HIGH) {
    return STATUS_PENDING_REVIEW;
  }
```

**Fix:**  
Change the comparison operator from `<` to `<=` so that expenses at exactly $5000 are included in the `pending_review` tier:
```javascript
  if (numericAmount <= THRESHOLD_HIGH) {
    return STATUS_PENDING_REVIEW;
  }
```

**Why This Matters:**  
The compliance thresholds define three tiers:
- `amount < 500` → `auto_approved`
- `500 <= amount <= 5000` → `pending_review`
- `amount > 5000` → `escalated`

The buggy code breaks the middle tier by using `<` instead of `<=`, causing the upper boundary ($5000) to fall into the escalated tier.

---

### CHAL-002: Category Code Validation Not Wired Up
**File:** `src/middleware/validationMiddleware.js`  
**Layer:** Validation Middleware  
**Complexity:** Easy (Missing Validation Call)

**Problem:**  
The validation middleware checks that `categoryCode` is present and is a non-empty string, but it never calls the `isValidCategoryCode()` utility function to verify that the code is one of the allowed values (TRAVEL, SUPPLIES, SOFTWARE, EQUIPMENT, MEALS). Invalid codes like 'FOOD' or 'INVALID' pass through without rejection.

**Original Code (Correct):**
```javascript
  if (!categoryCode || !isNonEmptyString(String(categoryCode))) {
    errors.push('categoryCode is required and must be a non-empty string');
  } else if (!isValidCategoryCode(categoryCode)) {
    errors.push('categoryCode must be one of: TRAVEL, SUPPLIES, SOFTWARE, EQUIPMENT, MEALS');
  }
```

**Buggy Code (Current):**
```javascript
  if (!categoryCode || !isNonEmptyString(String(categoryCode))) {
    errors.push('categoryCode is required and must be a non-empty string');
  }
```

**Fix:**  
Add the missing `else if` branch that calls `isValidCategoryCode()`:
```javascript
  if (!categoryCode || !isNonEmptyString(String(categoryCode))) {
    errors.push('categoryCode is required and must be a non-empty string');
  } else if (!isValidCategoryCode(categoryCode)) {
    errors.push('categoryCode must be one of: TRAVEL, SUPPLIES, SOFTWARE, EQUIPMENT, MEALS');
  }
```

**Why This Matters:**  
The `isValidCategoryCode()` function is defined in the same file and correctly checks against the allowed set. The validation logic is incomplete because the function is never invoked, allowing invalid category codes to reach the data layer.

---

### CHAL-003: Department Filter Not Passed Through
**File:** `src/controllers/expenseController.js`  
**Layer:** Expense Controller  
**Complexity:** Easy (Missing Parameter Passthrough)

**Problem:**  
The `listExpenses` handler reads the `department` query parameter from `req.query` but does not include it in the `filters` object passed to the expense store's `findAll()` method. The store correctly filters by department when the filter is provided, but the controller always calls `findAll()` without the department filter, causing all expenses to be returned regardless of the query parameter.

**Original Code (Correct):**
```javascript
    const { department, status } = req.query;

    const filters = {};
    if (department && department.trim() !== '') {
      filters.department = department.toUpperCase().trim();
    }
    if (status && status.trim() !== '') {
      filters.status = status.trim().toLowerCase();
    }
```

**Buggy Code (Current):**
```javascript
    const { department, status } = req.query;

    const filters = {};
    if (status && status.trim() !== '') {
      filters.status = status.trim().toLowerCase();
    }
```

**Fix:**  
Add the missing department filter block:
```javascript
    const { department, status } = req.query;

    const filters = {};
    if (department && department.trim() !== '') {
      filters.department = department.toUpperCase().trim();
    }
    if (status && status.trim() !== '') {
      filters.status = status.trim().toLowerCase();
    }
```

**Why This Matters:**  
The `department` variable is destructured from the query parameters, making it appear to be in use. However, it is never added to the `filters` object. The store's `findAll()` method correctly supports department filtering, so the bug is purely in the controller's parameter passthrough logic.

---

### CHAL-004: Budget Spending Not Accumulated on Create
**File:** `src/controllers/expenseController.js`  
**Layer:** Expense Controller  
**Complexity:** Easy (Missing Service Call)

**Problem:**  
The `createExpense` handler successfully creates an expense in the store and determines its compliance status, but it never calls `budgetService.addSpending()` to accumulate the department's spending. The budget service is imported and its methods work correctly — it is simply never invoked during the create flow. As a result, the `getDepartmentBudget` endpoint always shows zero spending.

**Original Code (Correct):**
```javascript
    const createdExpense = expenseStore.create(expenseData);

    budgetService.addSpending(createdExpense.department, createdExpense.amount);

    return res.status(201).json({ data: createdExpense });
```

**Buggy Code (Current):**
```javascript
    const createdExpense = expenseStore.create(expenseData);

    return res.status(201).json({ data: createdExpense });
```

**Fix:**  
Add the missing `budgetService.addSpending()` call after creating the expense:
```javascript
    const createdExpense = expenseStore.create(expenseData);

    budgetService.addSpending(createdExpense.department, createdExpense.amount);

    return res.status(201).json({ data: createdExpense });
```

**Why This Matters:**  
The `budgetService` is imported at the top of the controller file and is also used by the `getDepartmentBudget` handler, making it appear to be in active use. However, the `addSpending()` call is missing from the create flow. The budget endpoint works correctly on its own — it just never receives spending data because the accumulation step is skipped.

---

## Grading Criteria

| Criterion                      | Weight | Description                                                                    |
|--------------------------------|--------|--------------------------------------------------------------------------------|
| Compliance Boundary Logic      | 25%    | Correct use of `<=` operator for $5000 threshold in compliance evaluation      |
| Category Code Validation       | 25%    | Category code validation properly enforced via `isValidCategoryCode()` call     |
| Department Filter Passthrough  | 25%    | Department query parameter correctly added to filters object and passed to store |
| Budget Spending Accumulation   | 25%    | `budgetService.addSpending()` called during expense creation with correct params |

## Evaluation Notes

- **Architecture:** The application uses a layered architecture (controller → service → store) with middleware for validation. Candidates should demonstrate ability to trace data flow across these layers.
- **Bug Patterns:** All four bugs are localized to single functions in one or two files, making them independently fixable.
- **AI Assistance:** The AI assistant can help candidates understand the architecture, navigate the codebase, and trace execution flow, but should not reveal bug locations or provide fixes directly.
- **Debugging Strategy:** Candidates should:
  1. Read the failing test to understand expected behavior
  2. Trace backwards through the code to find where the behavior diverges
  3. Identify the specific line(s) causing the failure
  4. Implement the fix with minimal changes
- **Test Independence:** Each bug affects exactly one test. Fixing one bug does not affect the outcome of any other test.
