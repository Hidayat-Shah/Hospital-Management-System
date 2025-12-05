import { useEffect, useState } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function DoctorProfile() {
  const doctorId = localStorage.getItem('doctor_id');
  const [form, setForm] = useState({ name: '', email: '', tel: '', nic: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/doctor/profile/${doctorId}`)
      .then(res => setForm(res.data))
      .catch(() => toast.error('⚠️ Failed to load profile'));
  }, [doctorId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    setLoading(true);
    try {
      await axios.put(`http://localhost:5000/api/doctor/profile/${doctorId}`, form);
      toast.success('✅ Profile updated successfully');
    } catch (err) {
      toast.error(`❌ Update failed: ${err.response?.data?.message || 'Server error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '600px', padding: '2rem' }}>
      <h2 className="mb-4 text-center">Doctor Profile</h2>

      {['name', 'email', 'tel', 'nic'].map((field, i) => (
        <div className="mb-3" key={i}>
          <label htmlFor={field} className="form-label">{field.toUpperCase()}:</label>
          <input
            type={field === 'email' ? 'email' : 'text'}
            id={field}
            name={field}
            value={form[field]}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>
      ))}

      <div className="text-center">
        <button onClick={handleUpdate} className="btn btn-primary" disabled={loading}>
          {loading ? 'Updating...' : 'Update Profile'}
        </button>
      </div>

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}
