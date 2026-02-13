# Budget Compliance Expense Tracker

Fix the bugs in an AI-powered budget planner's expense approval system so that all compliance rules are correctly enforced.

## Context

A mid-size company uses an internal expense tracking system that enforces a three-tier compliance approval workflow:

- **Auto-approved**: Expenses under $500 are automatically approved.
- **Pending review**: Expenses from $500 up to $5,000 require manager approval.
- **Escalated**: Expenses over $5,000 require both manager and CFO approval.

The system also validates expense submissions, supports filtering expenses by department, and tracks each department's cumulative spending against a quarterly budget cap. However, the current implementation has several bugs causing compliance audit failures. Your task is to find and fix them.

## Functionality Requirements

1. **Compliance status assignment**: When an expense is submitted, the system must assign the correct status based on the amount. An expense of exactly $500 should be `pending_review` (not `auto_approved`). An expense of exactly $5,000 should be `pending_review` (not `escalated`). Amounts below $500 are `auto_approved`, and amounts above $5,000 are `escalated`.

2. **Input validation**: The system must reject expenses that have a negative or zero amount with a `400` error. It must also reject expenses whose `categoryCode` is not one of the allowed values: `TRAVEL`, `SUPPLIES`, `SOFTWARE`, `EQUIPMENT`, or `MEALS`. Both checks must be enforced.

3. **Department filtering**: When listing expenses via `GET /api/expenses?department=ENG`, the response must include only expenses belonging to the specified department. Currently, the filter parameter is ignored and all expenses are returned.

4. **Budget accumulation**: When a new expense is submitted, the department's cumulative spending total must be updated. The `GET /api/departments/:deptCode/budget` endpoint should reflect the correct `totalSpent` and `remainingBudget` values after expenses are created.

## Data Model

| Field        | Type   | Required | Description                                                                 |
|--------------|--------|----------|-----------------------------------------------------------------------------|
| id           | string | No       | Auto-generated UUID                                                         |
| amount       | number | Yes      | Expense amount in dollars (must be > 0)                                     |
| categoryCode | string | Yes      | One of: TRAVEL, SUPPLIES, SOFTWARE, EQUIPMENT, MEALS                        |
| department   | string | Yes      | Department code (e.g., ENG, MKT, OPS, HR, FIN)                             |
| submittedBy  | string | Yes      | Name or ID of the submitting employee                                       |
| description  | string | No       | Brief description of the expense                                            |
| status       | string | No       | System-assigned: `auto_approved`, `pending_review`, or `escalated`          |
| createdAt    | string | No       | ISO 8601 timestamp                                                          |

## Examples

```
POST /api/expenses
Body: {
  "amount": 500,
  "categoryCode": "TRAVEL",
  "department": "ENG",
  "submittedBy": "jsmith",
  "description": "Conference registration"
}

Response (201):
{
  "data": {
    "id": "a1b2c3d4-...",
    "amount": 500,
    "categoryCode": "TRAVEL",
    "department": "ENG",
    "submittedBy": "jsmith",
    "description": "Conference registration",
    "status": "pending_review",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

```
POST /api/expenses
Body: {
  "amount": -50,
  "categoryCode": "TRAVEL",
  "department": "ENG",
  "submittedBy": "jsmith"
}

Response (400):
{
  "error": "Amount must be a positive number"
}
```

```
POST /api/expenses
Body: {
  "amount": 100,
  "categoryCode": "FOOD",
  "department": "ENG",
  "submittedBy": "jsmith"
}

Response (400):
{
  "error": "Invalid category code"
}
```

```
GET /api/expenses?department=ENG

Response (200):
{
  "data": [ ...only ENG expenses... ],
  "total": 2
}
```

```
GET /api/departments/ENG/budget

Response (200):
{
  "data": {
    "departmentCode": "ENG",
    "quarterlyBudget": 50000,
    "totalSpent": 1500,
    "remainingBudget": 48500
  }
}
```

## Setup

```
npm install && npm test
```

## Notes

- Handle all edge test cases written in `tests/*.test.js`.
- The application uses in-memory storage — data resets on each restart.
- All department budget caps are initialized on startup.
- Focus on tracing data flow between layers to identify where expected behavior breaks down.
