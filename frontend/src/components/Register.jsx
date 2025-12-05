import { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Link } from 'react-router-dom';

export default function Register() {
  const [form, setForm] = useState({
    email: '',
    name: '',
    password: '',
    address: '',
    nic: '',
    dob: '',
    tel: '',
    specialty_id: '',
    role: 'patient',
  });

  const [specialties, setSpecialties] = useState([]);

  useEffect(() => {
    if (form.role === 'doctor' && specialties.length === 0) {
      axios
        .get('http://localhost:5000/api/specialties')
        .then((res) => setSpecialties(res.data))
        .catch((err) => {
          console.error('Failed to load specialties:', err);
          alert('Error loading specialties');
        });
    }
  }, [form.role, specialties]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    const { role } = form;
    let endpoint = '';
    let payload = {};

    if (role === 'admin') {
      endpoint = '/api/register/admin';
      payload = {
        email: form.email,
        password: form.password,
      };
    } else if (role === 'doctor') {
      endpoint = '/api/register/doctor';
      payload = {
        email: form.email,
        name: form.name,
        password: form.password,
        nic: form.nic,
        tel: form.tel,
        specialty_id: form.specialty_id,
      };
    } else if (role === 'patient') {
      if (!form.dob || isNaN(Date.parse(form.dob))) {
        return alert('Please enter a valid date of birth');
      }

      endpoint = '/api/register/patient';
      payload = {
        email: form.email,
        name: form.name,
        password: form.password,
        address: form.address,
        nic: form.nic,
        dob: form.dob,
        tel: form.tel,
      };
    } else {
      return alert('Invalid role');
    }

    try {
      await axios.post(`http://localhost:5000${endpoint}`, payload);
      alert(`${role} registered successfully`);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center min-vh-100"
      style={{
        background: 'linear-gradient(to right, #667eea, #764ba2)',
      }}
    >
      <div className="card p-4 shadow-lg" style={{ width: '100%', maxWidth: '600px', borderRadius: '15px', backdropFilter: 'blur(10px)',




background: 'rgba(255, 255, 255, 0.15)',
backdropFilter: 'blur(10px)',
color: '#fff',
border: '1px solid rgba(255, 255, 255, 0.3)',
     }}>
        <div className="card-body">
          <h3 className="text-center mb-4">Create an Account</h3>
          <form onSubmit={handleRegister}>
            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label">Role</label>
                <select className="form-select" name="role" value={form.role} onChange={handleChange}>
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Email</label>
                <input
                  name="email"
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {form.role !== 'admin' && (
              <>
                <div className="row mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Name</label>
                    <input
                      name="name"
                      className="form-control"
                      value={form.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">NIC</label>
                    <input
                      name="nic"
                      className="form-control"
                      value={form.nic}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="row mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Telephone</label>
                    <input
                      name="tel"
                      className="form-control"
                      value={form.tel}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Password</label>
                    <input
                      name="password"
                      type="password"
                      className="form-control"
                      value={form.password}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {form.role === 'patient' && (
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label">Address</label>
                  <input
                    name="address"
                    className="form-control"
                    value={form.address}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Date of Birth</label>
                  <input
                    name="dob"
                    type="date"
                    className="form-control"
                    value={form.dob}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            )}

            {form.role === 'doctor' && (
              <div className="mb-3">
                <label className="form-label">Specialty</label>
                <select
                  name="specialty_id"
                  className="form-select"
                  value={form.specialty_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Specialty</option>
                  {specialties.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.sname}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button type="submit" className="btn btn-primary w-100 mt-2">

              Register
            </button>

          </form>

          <div className="mt-4 text-center">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="text-decoration-none fw-bold text-primary">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
