import { useEffect, useState } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function ManageDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [editing, setEditing] = useState(null);
  const [specialties, setSpecialties] = useState([]);

  useEffect(() => {
    fetchDoctors();
    fetchSpecialties();
  }, []);

  const fetchDoctors = async () => {
    const res = await axios.get('http://localhost:5000/api/admin/doctors');
    setDoctors(res.data);
  };

  const fetchSpecialties = async () => {
    const res = await axios.get('http://localhost:5000/api/specialties');
    setSpecialties(res.data);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this doctor?')) return;
    await axios.delete(`http://localhost:5000/api/admin/doctors/${id}`);
    fetchDoctors();
  };

  const handleEdit = (doc) => setEditing(doc);

  const handleEditChange = (e) => {
    setEditing({ ...editing, [e.target.name]: e.target.value });
  };

  const handleEditSave = async () => {
    await axios.put(`http://localhost:5000/api/admin/doctors/${editing.docid}`, editing);
    setEditing(null);
    fetchDoctors();
  };

  return (
    <div className="container mt-2">
      <h2 className="mb-4 text-center">Manage Doctors</h2>

      <div className="table-responsive">
        <table className="table table-bordered table-striped text-center">
          <thead className="table-dark">
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>NIC</th>
              <th>Tel</th>
              <th>Specialty</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map(doc => (
              <tr key={doc.docid}>
                <td>{doc.name}</td>
                <td>{doc.email}</td>
                <td>{doc.nic}</td>
                <td>{doc.tel}</td>
                <td>{doc.specialty}</td>
                <td>
                  <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(doc)}>Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(doc.docid)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="card mt-5 shadow">
          <div className="card-body">
            <h4 className="card-title mb-4">Edit Doctor</h4>
            <form className="row g-3">
              <div className="col-md-6">
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  placeholder="Name"
                  value={editing.name}
                  onChange={handleEditChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="Email"
                  value={editing.email}
                  onChange={handleEditChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <input
                  type="text"
                  name="nic"
                  className="form-control"
                  placeholder="NIC"
                  value={editing.nic}
                  onChange={handleEditChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <input
                  type="text"
                  name="tel"
                  className="form-control"
                  placeholder="Telephone"
                  value={editing.tel}
                  onChange={handleEditChange}
                  required
                />
              </div>
              <div className="col-12">
                <select
                  name="specialty_id"
                  className="form-select"
                  value={editing.specialty_id || ''}
                  onChange={handleEditChange}
                  required
                >
                  <option value="">Select Specialty</option>
                  {specialties.map(s => (
                    <option key={s.id} value={s.id}>{s.sname}</option>
                  ))}
                </select>
              </div>

              <div className="col-12 text-end mt-3">
                <button type="button" className="btn btn-success me-2" onClick={handleEditSave}>
                  Save
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
