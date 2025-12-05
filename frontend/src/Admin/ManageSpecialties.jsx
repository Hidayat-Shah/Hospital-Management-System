import { useEffect, useState } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function ManageSpecialties() {
  const [specialties, setSpecialties] = useState([]);
  const [sname, setSname] = useState('');

  const loadSpecialties = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/specialties');
      setSpecialties(res.data);
    } catch (err) {
      console.error('Error fetching specialties:', err);
      alert('Failed to load specialties');
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/admin/specialties', { sname });
      alert('Specialty added');
      setSname('');
      loadSpecialties();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add specialty');
    }
  };

  useEffect(() => {
    loadSpecialties();
  }, []);

  return (
    <div className="container ">
      <h2 className="mb-4 text-center">Manage Specialties</h2>

      <div className="card shadow-sm p-4 mb-4">
        <form onSubmit={handleAdd} className="row g-3 align-items-center">
          <div className="col-md-10">
            <input
              type="text"
              className="form-control"
              placeholder="Enter specialty name"
              value={sname}
              onChange={(e) => setSname(e.target.value)}
              required
            />
          </div>
          <div className="col-md-2 d-grid">
            <button type="submit" className="btn btn-primary">Add</button>
          </div>
        </form>
      </div>

      <div className="card shadow-sm p-4">
        <h5 className="card-title mb-3">All Specialties</h5>
        <ul className="list-group">
          {specialties.map((s) => (
            <li key={s.id} className="list-group-item d-flex justify-content-between align-items-center">
              {s.sname}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
