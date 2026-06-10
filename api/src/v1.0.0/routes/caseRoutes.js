const express = require('express');
const router = express.Router();
const { getCases, getClosedCases, getCaseById, getCasesByDepartment, createNewCase, updateCaseStatusById, deleteCaseById } = require('../controllers/caseController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

// GET /api/v1/cases - Fetch all cases
router.get('/cases', authenticateToken, getCases);

// GET /api/v1/closed-cases - Fetch all closed cases
router.get('/closed-cases', authenticateToken, getClosedCases);

// GET /api/v1/cases/:id - Fetch a specific case by ID
router.get('/cases/:id', authenticateToken, getCaseById);

// GET /api/v1/cases/department/:department - Fetch cases by department
router.get('/cases/department/:department', authenticateToken, getCasesByDepartment);

// POST /api/v1/cases - Create a new case
router.post('/cases', authenticateToken, authorizeRoles(1, 2), createNewCase);

// PUT /api/v1/cases/:id - Update a case by ID
router.put('/cases/:id', authenticateToken, authorizeRoles(1, 2, 3), updateCaseStatusById);

// DELETE /api/v1/cases/:id - Delete a case by ID
router.delete('/cases/:id', authenticateToken, authorizeRoles(1), deleteCaseById);

module.exports = router;