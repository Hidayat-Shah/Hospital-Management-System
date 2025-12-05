import { useEffect, useState } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function PatientDashboard() {
  const patientId = localStorage.getItem('patient_id');
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/patient/${patientId}/dashboard`)
      .then(res => setAppointments(res.data))
      .catch(() => toast.error('Failed to load dashboard'));
  }, [patientId]);

  return (
    <div className="container" style={{ padding: '2rem' }}>
      <h2 className="mb-4 text-center">Upcoming Appointments</h2>
      
      {appointments.length === 0 ? (
        <p>No upcoming appointments.</p>
      ) : (
        <table className="table table-bordered table-striped">
          <thead>
            <tr>
              <th>Doctor</th>
              <th>Title</th>
              <th>Date</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map(a => (
              <tr key={a.appoid}>
                <td>{a.doctor_name}</td>
                <td>{a.title}</td>
                <td>{new Date(a.date).toLocaleDateString()}</td>
                <td>{a.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <ToastContainer />
    </div>
  );
}
