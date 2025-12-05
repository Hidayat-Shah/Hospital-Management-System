import { useEffect, useState } from 'react';
import axios from 'axios';

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/admin/appointments');
        setAppointments(res.data);
      } catch (err) {
        console.error('Failed to load appointments:', err);
        alert('Error loading appointments');
      }
    };

    fetchAppointments();
  }, []);

  return (
    <div style={{ padding: '2rem' }}>
      <h2 className="mb-4">All Appointments</h2>

      <table className="table table-bordered table-hover">
        <thead className="table-primary">
          <tr>
            <th>ID</th>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Title</th>
            <th>Date</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map(app => (
            <tr key={app.appoid}>
              <td>{app.appoid}</td>
              <td>{app.patient_name}</td>
              <td>{app.doctor_name}</td>
              <td>{app.title}</td>
              <td>{new Date(app.date).toLocaleDateString()}</td>
              <td>{app.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
