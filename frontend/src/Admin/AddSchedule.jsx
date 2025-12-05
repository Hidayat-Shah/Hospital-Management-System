import { useEffect, useState } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function AddSchedule() {
  const [form, setForm] = useState({
    doctor_id: '',
    title: '',
    date: '',
    time: '',
    nop: 1,
  });

  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:5000/api/admin/doctors')
      .then(res => setDoctors(res.data))
      .catch(err => {
        console.error('Error loading doctors:', err);
        alert('Failed to load doctors');
      });
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/admin/schedule', form);
      alert('Schedule added successfully');
      setForm({ doctor_id: '', title: '', date: '', time: '', nop: 1 });
    } catch (err) {
      console.error('Schedule add error:', err);
      alert('Failed to add schedule');
    }
  };

  return (
    <div className="container mt-3" style={{ maxWidth: '600px' }}>
      <div className="card shadow">
        <div className="card-body">
          <h4 className="card-title text-center mb-4">Add Doctor Schedule</h4>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Doctor</label>
              <select
                name="doctor_id"
                className="form-select"
                value={form.doctor_id}
                onChange={handleChange}
                required
              >
                <option value="">Select Doctor</option>
                {doctors.map(d => (
                  <option key={d.docid} value={d.docid}>
                    {d.name} - {d.email}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Title</label>
              <input
                name="title"
                className="form-control"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  name="date"
                  className="form-control"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Time</label>
                <input
                  type="time"
                  name="time"
                  className="form-control"
                  value={form.time}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label">No. of Patients</label>
              <input
                type="number"
                name="nop"
                className="form-control"
                min="1"
                value={form.nop}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary w-100">
              Add Schedule
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
