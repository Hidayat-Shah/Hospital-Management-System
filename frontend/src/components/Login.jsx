import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'react-toastify/dist/ReactToastify.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patient');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/login', {
        email,
        password,
        role,
      });

      const { token, role: userRole, user } = res.data;

      localStorage.setItem('token', token);
      localStorage.setItem('role', userRole);

      if (userRole === 'doctor' && user?.docid) {
        localStorage.setItem('doctor_id', user.docid);
      } else if (userRole === 'patient' && user?.pid) {
        localStorage.setItem('patient_id', user.pid);
      }

      toast.success('Login successful');
      setTimeout(() => {
        window.location.href = `/${userRole}/dashboard`;
      }, 1000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center vh-100"
      style={{
        background: 'linear-gradient(to right, #667eea, #764ba2)',
        backgroundSize: 'cover',
      }}
    >
      <div
        className="card p-4 shadow-lg"
        style={{
          width: '100%',
          maxWidth: '400px',
          borderRadius: '20px',
          background: 'rgba(255, 255, 255, 0.15)',
          backdropFilter: 'blur(10px)',
          color: '#fff',
          border: '1px solid rgba(255, 255, 255, 0.3)',
        }}
      >
        <div className="card-body">
          <h3 className="text-center mb-4">Welcome Back</h3>
          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="form-label">Email address</label>
              <input
                type="email"
                className="form-control"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Role</label>
              <select
                className="form-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <button type="submit" className="btn btn-light w-100">
              Login
            </button>

            <div className="text-center mt-3">
              <Link to="/forgot-password" className="d-block text-white text-decoration-underline">
                Forgot Password?
              </Link>
              <span className="text-white-50">Don't have an account?</span>
              <Link to="/register" className="btn btn-outline-light mt-2 w-100">
                Register
              </Link>
            </div>
          </form>
        </div>
      </div>
      <ToastContainer position="top-center" autoClose={3000} />
    </div>
  );
}
