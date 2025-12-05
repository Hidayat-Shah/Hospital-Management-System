import { useEffect, useState } from 'react';
import axios from 'axios';

export default function ManageSchedules() {
  const [schedules, setSchedules] = useState([]);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/schedules');
      setSchedules(res.data);
    } catch (err) {
      console.error('Error loading schedules:', err);
      alert('Failed to load schedules');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this schedule?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/schedules/${id}`);
      fetchSchedules();
    } catch (err) {
      alert('Failed to delete schedule');
    }
  };

  const handleEdit = (schedule) => {
    setEditing({ ...schedule });
  };

  const handleEditChange = (e) => {
    setEditing({ ...editing, [e.target.name]: e.target.value });
  };

  const handleEditSave = async () => {
    try {
      await axios.put(`http://localhost:5000/api/admin/schedules/${editing.scheduleid}`, editing);
      alert('Schedule updated successfully');
      setEditing(null);
      fetchSchedules();
    } catch (err) {
      console.error('Update failed:', err);
      alert('Failed to update schedule');
    }
  };

  return (
    <div className="container my-4">
      <h2 className="mb-4">Manage Doctor Schedules</h2>

      <div className="table-responsive">
        <table className="table table-bordered table-hover">
          <thead className="table-light">
            <tr>
              <th>Doctor</th>
              <th>Title</th>
              <th>Date</th>
              <th>Time</th>
              <th>No. of Patients</th>
              <th>Booked</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {schedules.map((s) => (
              <tr key={s.scheduleid}>
                <td>{s.doctor_name}</td>
                <td>{s.title}</td>
                <td>{new Date(s.date).toLocaleDateString()}</td>
                <td>{s.time}</td>
                <td>{s.nop}</td>
                <td>{s.booked_count} / {s.nop}</td>
                <td>
                  <button className="btn btn-sm btn-primary me-2" onClick={() => handleEdit(s)}>Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(s.scheduleid)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="card mt-5">
          <div className="card-header">Edit Schedule</div>
          <div className="card-body">
            <div className="mb-3">
              <label className="form-label">Title</label>
              <input
                name="title"
                value={editing.title}
                onChange={handleEditChange}
                className="form-control"
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Date</label>
              <input
                type="date"
                name="date"
                value={editing.date}
                onChange={handleEditChange}
                className="form-control"
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Time</label>
              <input
                type="time"
                name="time"
                value={editing.time}
                onChange={handleEditChange}
                className="form-control"
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">No. of Patients</label>
              <input
                type="number"
                name="nop"
                value={editing.nop}
                onChange={handleEditChange}
                className="form-control"
                required
              />
            </div>
            <button className="btn btn-success me-2" onClick={handleEditSave}>Save</button>
            <button className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
