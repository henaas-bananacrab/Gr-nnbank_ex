const { fetchCases, fetchClosedCases, fetchCaseById, fetchCasesByDepartment, createCase, updateCaseStatus, deleteCase  } = require('../repositories/caseRepository');

// Get cases

/// Get all cases
async function getCases(req, res) {
    try {
        const cases = await fetchCases();
        res.status(200).json({success: true, message: 'Cases fetched successfully', data: cases});
    } catch (error) {
        console.error('Error fetching cases:', error);
        res.status(500).json({success: false, message: 'Error fetching cases'});
    }
}

/// Get closed cases
async function getClosedCases(req, res) {
    try {
        const cases = await fetchClosedCases();
        res.status(200).json({success: true, message: 'Closed cases fetched successfully', data: cases});
    } catch (error) {
        console.error('Error fetching closed cases:', error);
        res.status(500).json({success: false, message: 'Error fetching closed cases'});
    }
}

/// Get case by ID
async function getCaseById(req, res) {
    const caseId = req.params.id;
    try {
        const caseData = await fetchCaseById(caseId);
        if (caseData) {
            res.status(200).json({success: true, message: 'Case fetched successfully', data: caseData});
        } else {
            res.status(404).json({success: false, message: 'Case not found'});
        }
    } catch (error) {
        console.error('Error fetching case by ID:', error);
        res.status(500).json({success: false, message: 'Error fetching case by ID'});
    }
}

/// Get cases by department
async function getCasesByDepartment(req, res) {
    const department = req.params.department;
    try {
        const cases = await fetchCasesByDepartment(department);
        res.status(200).json({success: true, message: 'Cases fetched successfully', data: cases});
    } catch (error) {
        console.error('Error fetching cases by department:', error);
        res.status(500).json({success: false, message: 'Error fetching cases by department'});
    }
}

// Other case-related endpoints

/// Create a new case
async function createNewCase(req, res) {
    const { title, description, priority, status, department } = req.body;
    try {
        const newCase = await createCase(title, description, priority, status, department);
        res.status(201).json({success: true, message: 'Case created successfully', data: newCase});
    } catch (error) {
        console.error('Error creating case:', error);
        res.status(500).json({success: false, message: 'Error creating case'});
    }
}

/// Update case status
async function updateCaseStatusById(req, res) {
    const caseId = req.params.id;
    const { status, fix } = req.body;
    try {
        const updatedCase = await updateCaseStatus(caseId, status, fix);
        res.status(200).json({success: true, message: 'Case status updated successfully', data: updatedCase});
    } catch (error) {
        console.error('Error updating case status:', error);
        res.status(500).json({success: false, message: 'Error updating case status'});
    }
}

/// Delete a case
async function deleteCaseById(req, res) {
    const caseId = req.params.id;
    try {
        const deletedCase = await deleteCase(caseId);
        res.status(200).json({success: true, message: 'Case deleted successfully', data: deletedCase});
    } catch (error) {
        console.error('Error deleting case:', error);
        res.status(500).json({success: false, message: 'Error deleting case'});
    }
}

module.exports = {
    getCases,
    getClosedCases,
    getCaseById,
    getCasesByDepartment,
    createNewCase,
    updateCaseStatusById,
    deleteCaseById
};