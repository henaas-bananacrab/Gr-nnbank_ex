import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api/v1';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// Add token to all requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 responses
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('authToken');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const userApi = {
    login: (username, password) => api.post('/login', { username, password }),
    register: (username, password, role) => api.post('/register', { username, password, role }),
};

export const caseApi = {
    getCases: () => api.get('/cases').then((response) => response.data.data || response.data.cases || []),
    getClosedCases: () => api.get('/closed-cases').then((response) => response.data.data || response.data.cases || []),
    getCaseById: (id) => api.get(`/cases/${id}`).then((response) => response.data.data || response.data.case || null),
    getCasesByDepartment: (department) => api.get(`/cases/department/${department}`).then((response) => response.data.data || response.data.cases || []),
    createCase: (title, description, priority, status = 1, department) => api.post('/cases', { title, description, priority, status, department }),
    updateCase: (id, status, fix) => api.put(`/cases/${id}`, { status, fix }),
    deleteCase: (id) => api.delete(`/cases/${id}`),
}

export default api;