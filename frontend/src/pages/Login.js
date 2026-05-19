import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';

function Login({ setUser }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await authAPI.login(form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('username', res.data.username);
      setUser({ username: res.data.username });
      navigate('/products');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check credentials.');
    } finally { setLoading(false); }
  };

  return (
    <div className="form-container">
      <h2>🔐 Login</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <input className="input" type="text" placeholder="Username" value={form.username}
          onChange={e => setForm({...form, username: e.target.value})} required />
        <input className="input" type="password" placeholder="Password" value={form.password}
          onChange={e => setForm({...form, password: e.target.value})} required />
        <button className="btn btn-primary" type="submit" style={{width:'100%'}} disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p style={{textAlign:'center', marginTop:'1rem'}}>
        No account? <Link to="/register">Register here</Link>
      </p>
    </div>
  );
}
export default Login;
