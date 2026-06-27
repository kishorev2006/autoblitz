import api from './api';

export async function joinQueue(data, driverId) {
  const res = await api.post('/queue/join', data);
  return res.data;
}

export async function leaveQueue(data, driverId) {
  const res = await api.post('/queue/leave');
  return res.data;
}

export async function fetchQueue() {
  const res = await api.get('/queue');
  return res.data;
}

export async function fetchQueueHistory() {
  const res = await api.get('/queue/history');
  return res.data;
}

export async function fetchStand() {
  const res = await api.get('/stand');
  return res.data;
}

export async function updateStand(standData) {
  const res = await api.put('/stand', standData);
  return res.data;
}

export async function clearStand() {
  const res = await api.delete('/stand');
  return res.data;
}

export async function completeTripByAdmin(data, driverId) {
  const res = await api.post(`/queue/admin/remove/${driverId}`, { status: 'Completed' });
  return res.data;
}

export async function removeFromQueue(data, driverId) {
  const res = await api.post(`/queue/admin/remove/${driverId}`, { status: 'Removed by Admin' });
  return res.data;
}

export async function clearQueue(data) {
  const res = await api.post('/queue/admin/clear');
  return res.data;
}

export async function pingQueueLocation(lat, lng) {
  const res = await api.post('/queue/ping', { lat, lng });
  return res.data;
}
