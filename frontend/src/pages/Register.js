import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';

function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      await authAPI.register(form);
      setSuccess('Registered successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data || 'Registration failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="form-container">
      <h2>📝 Register</h2>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      <form onSubmit={handleSubmit}>
        <input className="input" type="text" placeholder="Username (min 3 chars)" value={form.username}
          onChange={e => setForm({...form, username: e.target.value})} required minLength={3} />
        <input className="input" type="email" placeholder="Email" value={form.email}
          onChange={e => setForm({...form, email: e.target.value})} required />
        <input className="input" type="password" placeholder="Password (min 6 chars)" value={form.password}
          onChange={e => setForm({...form, password: e.target.value})} required minLength={6} />
        <button className="btn btn-primary" type="submit" style={{width:'100%'}} disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>
      </form>
      <p style={{textAlign:'center', marginTop:'1rem'}}>
        Already registered? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}
export default Register;
