import React, { useState } from 'react';
import './AuthPage.css';
import { useNavigate } from 'react-router-dom';
import { useStateContext } from '../../Contexts/ContextProvider';
const API_URL = import.meta.env.VITE_API_URL;
interface User {
  id: number;
  name: string;
  email: string;
}

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { setUser, setToken } = useStateContext();


  const loginUserApi = async (email: string, password: string): Promise<any | null> => {
    try {
      const response = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Login error:', error);
      return null;
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const response = await loginUserApi(email, password);

    if (!response || !response.access_token) {
      alert('Invalid email or password');
      return;
    }

    alert(`Welcome ${response.user.name}`);
    setUser(response.user);
    setToken(response.access_token);
    navigate('/');
  }


  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="section-title">Login</h2>
        <form className="auth-form" onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button className="save-button" type="submit">
            Login
          </button>
        </form>
        <p className="auth-footer">
          Don't have an account? <a href="/register">Register</a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
