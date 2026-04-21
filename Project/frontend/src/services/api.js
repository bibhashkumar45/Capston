import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api' });
export const fetchPredictions = async () => (await api.get('/predictions')).data;
export const createPrediction = async (payload) => (await api.post('/predictions', payload)).data;
export const fetchRiskSummary = async () => (await api.get('/analytics/risk-summary')).data;
export const fetchRealtimeClimate = async (region) =>
  (await api.get('/predictions/realtime-climate', { params: { region } })).data;
export const simulateScenario = async (payload) =>
  (await api.post('/predictions/scenario-simulate', payload)).data;
export const downloadPredictionReport = async (payload) =>
  (await api.post('/predictions/report/pdf', payload, { responseType: 'blob' })).data;
export default api;
