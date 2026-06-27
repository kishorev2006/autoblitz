import api from './api';

export async function loginDriver(data, phone, pass) {
  try {
    const res = await api.post('/auth/driver/login', { phone, pass });
    // API returns { token, driver }
    // We should save the token, but we'll return { ...driver, token: res.data.token }
    return { ...res.data.driver, token: res.data.token };
  } catch (err) {
    throw new Error(err.response?.data?.message || 'Login failed');
  }
}

export async function registerDriver(data, { name, phone, auto, pass, lang }) {
  if (name.length < 3)          throw new Error('Name is too short');
  if (phone.length !== 10)       throw new Error('Phone must be 10 digits');
  if (!/^TN\d{2}\s?[A-Z]{1,2}\s?\d{4}$/i.test(auto))
    throw new Error('Invalid auto number (e.g., TN69 AB 1234)');
  if (pass.length < 6)           throw new Error('Password must be at least 6 characters');

  try {
    const res = await api.post('/auth/driver/register', { name, phone, auto, pass, lang });
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || 'Registration failed');
  }
}

export async function loginAdmin(username, pass) {
  try {
    const res = await api.post('/auth/admin/login', { username, pass });
    return { ...res.data.admin, token: res.data.token };
  } catch (err) {
    throw new Error(err.response?.data?.message || 'Admin login failed');
  }
}
