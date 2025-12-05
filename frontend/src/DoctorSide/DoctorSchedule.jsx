import { useEffect, useState } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function DoctorSchedule() {
  const doctorId = localStorage.getItem('doctor_id');
  const [schedules, setSchedules] = useState([]);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/schedule/${doctorId}`)
      .then(res => setSchedules(res.data))
      .catch(() => toast.error('Failed to load schedules'));
  }, [doctorId]);

  return (
    <div className="container" style={{ padding: '2rem', maxWidth: '800px' }}>
      <h2 className="mb-4 text-center">My Upcoming Schedules</h2>

      {schedules.length === 0 ? (
        <p>No schedules available.</p>
      ) : (
        <table className="table table-bordered table-striped">
          <thead>
            <tr>
              <th>Title</th>
              <th>Date</th>
              <th>Time</th>
              <th>Number of Patients</th>
            </tr>
          </thead>
          <tbody>
            {schedules.map(s => (
              <tr key={s.scheduleid}>
                <td>{s.title}</td>
                <td>{new Date(s.date).toLocaleDateString()}</td>
                <td>{s.time}</td>
                <td>{s.nop}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <ToastContainer />
    </div>
  );
}
