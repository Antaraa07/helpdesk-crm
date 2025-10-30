import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

export const dashboardAPI = () => API.get('/dashboard');
export const ticketsAPI = () => API.get('/tickets');

export default API;
