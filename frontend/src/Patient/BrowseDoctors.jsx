import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function BrowseDoctors() {
  const [specialties, setSpecialties] = useState([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    fetchSpecialties();
  }, []);

  const fetchSpecialties = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/specialties');
      setSpecialties(res.data);
    } catch (err) {
      toast.error('Failed to load specialties');
    }
  };

  const fetchDoctors = async (specialty_id) => {
    setSelectedSpecialty(specialty_id);
    try {
      const res = await axios.get(`http://localhost:5000/api/patient/doctors/${specialty_id}`);
      setDoctors(res.data);
    } catch (err) {
      toast.error('Failed to load doctors');
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <h2 className="text-center mb-4">Browse Doctors by Specialty</h2>

      <div className="form-group mb-4">
        <label htmlFor="specialty-select">Select a Specialty</label>
        <select
          id="specialty-select"
          className="form-control"
          value={selectedSpecialty}
          onChange={(e) => fetchDoctors(e.target.value)}
        >
          <option value="">Select a Specialty</option>
          {specialties.map((s) => (
            <option key={s.id} value={s.id}>
              {s.sname}
            </option>
          ))}
        </select>
      </div>

      {doctors.length === 0 && selectedSpecialty !== '' && (
        <div className="alert alert-warning" role="alert">
          No doctors available for the selected specialty.
        </div>
      )}

      {doctors.length > 0 && (
        <table className="table table-bordered table-striped">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Telephone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((d) => (
              <tr key={d.docid}>
                <td>{d.name}</td>
                <td>{d.email}</td>
                <td>{d.tel}</td>
                <td>
                  <Link to={`/patient/doctor/${d.docid}/schedule`} className="btn btn-primary btn-sm">
                    View Schedule
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <ToastContainer />
    </div>
  );
}
