import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:3001' });

export const getEventos = () => api.get('/eventos');
export const createEvento = (data) => api.post('/eventos', data);
export const updateEvento = (id, data) => api.put(`/eventos/${id}`, data);
export const deleteEvento = (id) => api.delete(`/eventos/${id}`);

export const getParticipantes = () => api.get('/participantes');
export const createParticipante = (data) => api.post('/participantes', data);