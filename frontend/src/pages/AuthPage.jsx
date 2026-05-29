import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUser, loginUser } from '../services/api.js';

export default function AuthPage({ user, setUser }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const action = isLogin ? loginUser : registerUser;
      const payload = isLogin ? { email: form.email, password: form.password } : form;
      const { data } = await action(payload);
      if (data.token) {
        localStorage.setItem('nearbybites_token', data.token);
      }
      if (data.user) {
        setUser(data.user);
      }
      setMessage('Welcome! You are now logged in.');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to authenticate');
    }
  };

  return (
    <main className="auth-panel glass-card center-card">
      <div className="auth-head">
        <h2>{isLogin ? 'Welcome back' : 'Create account'}</h2>
        <p>{isLogin ? 'Login to manage your bookings and favorites.' : 'Sign up to discover nearby restaurants with GPS.'}</p>
      </div>
      <form onSubmit={handleSubmit} className="auth-form">
        {!isLogin && (
          <label>
            Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
        )}
        {!isLogin && (
          <label>
            Account type
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="user">Customer</option>
              <option value="owner">Restaurant owner</option>
            </select>
          </label>
        )}
        <label>
          Email
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </label>
        <label>
          Password
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </label>
        <button type="submit" className="btn btn-primary">{isLogin ? 'Sign in' : 'Register'}</button>
        <button type="button" className="auth-switch btn btn-secondary" onClick={() => { setIsLogin(!isLogin); setMessage(''); }}>
          {isLogin ? 'Need an account? Register' : 'Already registered? Login'}
        </button>
        {message && <p className="form-message" role="status">{message}</p>}
      </form>
    </main>
  );
}
