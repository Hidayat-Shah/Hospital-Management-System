import { useEffect, useState } from 'react';
import axios from 'axios';

export default function DoctorDashboard() {
  const doctorId = localStorage.getItem('doctor_id');
  const [data, setData] = useState({ today_appointments: [], upcoming_schedules: [] });

  useEffect(() => {
    axios.get(`http://localhost:5000/api/doctor/${doctorId}/dashboard`)
      .then(res => setData(res.data))
      .catch(() => alert('Failed to load doctor dashboard'));
  }, [doctorId]);

  return (
    <div style={{ padding: '2rem' }}>
      <h2 className="mb-4">Doctor Dashboard</h2>

      <div className="mb-5">
        <h3>Today's Appointments</h3>
        {data.today_appointments.length === 0 ? (
          <p>No appointments today.</p>
        ) : (
          <table className="table table-bordered table-hover">
            <thead className="table-primary">
              <tr>
                <th>Patient</th>
                <th>Title</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {data.today_appointments.map(a => (
                <tr key={a.appoid}>
                  <td>{a.patient_name}</td>
                  <td>{a.title}</td>
                  <td>{a.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div>
        <h3>Upcoming Schedules</h3>
        {data.upcoming_schedules.length === 0 ? (
          <p>No upcoming schedules.</p>
        ) : (
          <table className="table table-bordered table-hover" style={{ marginTop: '1rem' }}>
            <thead className="table-primary">
              <tr>
                <th>Title</th>
                <th>Date</th>
                <th>Time</th>
                <th>Slots</th>
              </tr>
            </thead>
            <tbody>
              {data.upcoming_schedules.map(s => (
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
      </div>
    </div>
  );
}
