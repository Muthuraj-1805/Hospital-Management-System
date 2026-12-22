import api from './axios';

export const getDoctors = () => api.get('/getall');
export const getDoctorById = (docid) => api.get(`/get/${docid}`);
export const createDoctor = (formData) => api.post('/save', formData);
export const updateDoctor = (docid, formData) => api.put(`/${docid}`, formData);
export const deleteDoctor = (docid) => api.delete(`/delete/${docid}`);
