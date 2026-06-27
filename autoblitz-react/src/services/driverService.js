import api from './api';

export async function fetchDrivers() {
  const res = await api.get('/admin/drivers');
  return res.data;
}

export async function fetchMe() {
  const res = await api.get('/driver/me');
  return res.data;
}

export async function approveDriver(driverId) {
  const res = await api.put(`/admin/drivers/${driverId}/approve`);
  return res.data;
}

export async function rejectDriver(driverId) {
  const res = await api.put(`/admin/drivers/${driverId}/reject`);
  return res.data;
}

export async function deleteDriver(data, driverId) {
  const res = await api.delete(`/admin/drivers/${driverId}`);
  return res.data;
}

export async function updateProfile(data, driverId, { name, auto }) {
  const res = await api.put('/driver/me', { name, auto });
  return res.data;
}

export async function updateLanguage(data, driverId, lang) {
  const res = await api.put('/driver/me', { lang });
  return res.data;
}
