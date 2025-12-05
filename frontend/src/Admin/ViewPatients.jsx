import { useEffect, useState, useRef } from 'react';
import axios from 'axios';

export default function ViewPatients() {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const printRef = useRef(null); // For printing

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/patients');
      setPatients(res.data);
    } catch (err) {
      console.error('Error loading patients:', err);
      alert('Failed to load patients');
    }
  };

  const viewAppointments = async (patient) => {
    setSelectedPatient(patient);
    try {
      const res = await axios.get(`http://localhost:5000/api/admin/patients/${patient.pid}/appointments`);
      setAppointments(res.data);
    } catch (err) {
      alert('Failed to load appointment history');
    }
  };

  const handlePrint = () => {
    const originalContent = document.body.innerHTML;
    const printContent = printRef.current.innerHTML;
    document.body.innerHTML = printContent;
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload(); // reload React state after print
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h2 className="mb-4">Patients</h2>

      <div className="mb-4">
        <input
          type="text"
          className="form-control"
          placeholder="Search by name, email, or NIC"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <table className="table table-bordered table-hover">
        <thead className="table-primary">
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>NIC</th>
            <th>Tel</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {patients
            .filter(p =>
              p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
              p.nic.toLowerCase().includes(searchTerm.toLowerCase())
            )
            .map(p => (
              <tr key={p.pid}>
                <td>{p.name}</td>
                <td>{p.email}</td>
                <td>{p.nic}</td>
                <td>{p.tel}</td>
                <td>
                  <button 
                    onClick={() => viewAppointments(p)} 
                    className="btn btn-primary"
                  >
                    View Appointments
                  </button>
                </td>
              </tr>
            ))}
        </tbody>
      </table>

      {selectedPatient && (
        <div>
          <div ref={printRef}>
            <h3>Appointment History for {selectedPatient.name}</h3>
            {appointments.length === 0 ? (
              <p>No appointments found.</p>
            ) : (
              <table className="table table-bordered table-hover" style={{ width: '100%' }}>
                <thead className="table-primary">
                  <tr>
                    <th>Appointment ID</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Title</th>
                    <th>Doctor</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(a => (
                    <tr key={a.appoid}>
                      <td>{a.appoid}</td>
                      <td>{a.schedule_date}</td>
                      <td>{a.time}</td>
                      <td>{a.title}</td>
                      <td>{a.doctor_name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {appointments.length > 0 && (
            <button onClick={handlePrint} className="btn btn-success" style={{ marginTop: '1rem' }}>
              Print / Export PDF
            </button>
          )}
        </div>
      )}
    </div>
  );
}
