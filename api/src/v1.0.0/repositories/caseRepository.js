const mysql = require('mysql2/promise');
const db = require('../database/db');

// Fetching cases

/// Fetch all cases except those with status "Closed" (status_id = 3)
async function fetchCases() {
    try {
        const [rows] = await db.execute(`
            SELECT
                c.case_id,
                c.title,
                c.description,
                p.priority_id,
                p.priority_name AS priority,
                s.status_id,
                s.status_name AS status,
                r.role_id,
                r.role_name AS department,
                c.fix
                FROM \`case\` c
                LEFT JOIN priority p ON c.priority = p.priority_id
                LEFT JOIN status s ON c.status = s.status_id
                LEFT JOIN role r ON c.department = r.role_id
                WHERE c.status <> 3
                ORDER BY p.priority_id DESC
        `);

        return rows;
    } catch (error) {
        console.error('Error fetching cases:', error);
        throw error;
    }
}

/// Fetch all closed cases (status_id = 3)
async function fetchClosedCases() {
    try {
        const [rows] = await db.execute(`
            SELECT
                c.case_id,
                c.title,
                c.description,
                p.priority_id,
                p.priority_name AS priority,
                s.status_id,
                s.status_name AS status,
                r.role_id AS department_id,
                r.role_name AS department,
                c.fix
                FROM \`case\` c
                LEFT JOIN priority p ON c.priority = p.priority_id
                LEFT JOIN status s ON c.status = s.status_id
                LEFT JOIN role r ON c.department = r.role_id
                WHERE c.status = 3
                ORDER BY p.priority_id DESC
        `);
        return rows;
    } catch (error) {
        console.error('Error fetching closed cases:', error);
        throw error;
    }
}

/// Fetch a specific case by ID
async function fetchCaseById(caseId) {
    try {
        const [rows] = await db.execute(`
            SELECT
                c.case_id,
                c.title,
                c.description,
                p.priority_id,
                p.priority_name AS priority,
                s.status_id,
                s.status_name AS status,
                r.role_id AS department_id,
                r.role_name AS department,
                c.fix
                FROM \`case\` c
                LEFT JOIN priority p ON c.priority = p.priority_id
                LEFT JOIN status s ON c.status = s.status_id
                LEFT JOIN role r ON c.department = r.role_id
                WHERE c.case_id = ?
        `, [caseId]);
        return rows[0];
    } catch (error) {
        console.error('Error fetching case by ID:', error);
        throw error;
    }
}

/// fetch cases assigned to a specific department (role_id)
async function fetchCasesByDepartment(departmentId) {
    try {
        const [rows] = await db.execute(`
            SELECT
                c.case_id,
                c.title,
                c.description,
                p.priority_id,
                p.priority_name AS priority,
                s.status_id,
                s.status_name AS status,
                r.role_id AS department_id,
                r.role_name AS department,
                c.fix
                FROM \`case\` c
                LEFT JOIN priority p ON c.priority = p.priority_id
                LEFT JOIN status s ON c.status = s.status_id
                LEFT JOIN role r ON c.department = r.role_id
                WHERE c.department = ?
                ORDER BY p.priority_id DESC
        `, [departmentId]);
        return rows;
    } catch (error) {
        console.error('Error fetching cases by department:', error);
        throw error;
    }
}

// Other case-related endpoints

/// Create a new case
async function createCase(title, description, priority, status, department) {
    try {
        const [results] = await db.execute(' INSERT INTO `case` (title, description, priority, status, department, fix) VALUES (?, ?, ?, ?, ?, ?)', [title, description, priority, status, department, null]);
        return results;
    } catch (error) {
        console.error('Error creating case:', error);
        throw error;
    }
}

/// Update case status
async function updateCaseStatus(caseId, statusId, fix) {
    try {
        const [rows] = await db.execute(`
            UPDATE \`case\`
            SET status = ?, fix = ?
            WHERE case_id = ?
        `, [statusId, fix, caseId]);
        return rows;
    } catch (error) {
        console.error('Error updating case status:', error);
        throw error;
    }
}

/// Delete a case
async function deleteCase(caseId) {
    try {
        const [rows] = await db.execute(`
            DELETE FROM \`case\`
            WHERE case_id = ?
        `, [caseId]);
        return rows;
    } catch (error) {
        console.error('Error deleting case:', error);
        throw error;
    }
}

module.exports = {
    fetchCases,
    fetchClosedCases,
    fetchCaseById,
    fetchCasesByDepartment,
    createCase,
    updateCaseStatus,
    deleteCase
};