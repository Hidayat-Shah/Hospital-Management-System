import { useEffect, useState } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function DoctorPatients() {
  const doctorId = localStorage.getItem('doctor_id');
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/doctor/${doctorId}/patients`)
      .then(res => setPatients(res.data))
      .catch(() => toast.error('Failed to load patients'));
  }, [doctorId]);

  const viewHistory = async (patient) => {
    setSelectedPatient(patient);
    try {
      const res = await axios.get(`http://localhost:5000/api/admin/patients/${patient.pid}/appointments`);
      setAppointments(res.data);
    } catch {
      toast.error('Failed to load appointment history');
    }
  };

  return (
    <div className="container" style={{ padding: '2rem' }}>
      <h2 className="mb-4 text-center">Patients Under My Care</h2>

      {patients.length === 0 ? (
        <p>No patients found.</p>
      ) : (
        <table className="table table-bordered table-striped">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>NIC</th>
              <th>Telephone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map(p => (
              <tr key={p.pid}>
                <td>{p.name}</td>
                <td>{p.email}</td>
                <td>{p.nic}</td>
                <td>{p.tel}</td>
                <td>
                  <button className="btn btn-info" onClick={() => viewHistory(p)}>
                    View History
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selectedPatient && (
        <div style={{ marginTop: '2rem' }}>
          <h3>Appointment History for {selectedPatient.name}</h3>
          {appointments.length === 0 ? (
            <p>No appointments found.</p>
          ) : (
            <table className="table table-bordered table-striped">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Title</th>
                  <th>Doctor</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map(app => (
                  <tr key={app.appoid}>
                    <td>{app.appoid}</td>
                    <td>{app.schedule_date}</td>
                    <td>{app.time}</td>
                    <td>{app.title}</td>
                    <td>{app.doctor_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <ToastContainer />
    </div>
  );
}
