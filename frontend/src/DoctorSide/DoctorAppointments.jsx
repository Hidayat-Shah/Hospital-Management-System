import { useEffect, useState } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function DoctorAppointments() {
  const doctorId = localStorage.getItem('doctor_id');
  const [appointments, setAppointments] = useState([]);

  const loadAppointments = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/doctor/${doctorId}/appointments`);
      setAppointments(res.data);
    } catch (err) {
      toast.error('Failed to load appointments');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`http://localhost:5000/api/appointments/${id}/status`, { status });
      loadAppointments(); // refresh data
      toast.success(`Appointment marked as ${status}`);
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [doctorId]);

  return (
    <div className="container" style={{ padding: '2rem' }}>
      <h2 className="mb-4 text-center">My Appointments</h2>

      {appointments.length === 0 ? (
        <p>No appointments available.</p>
      ) : (
        <table className="table table-bordered table-striped">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Title</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map(app => (
              <tr key={app.appoid}>
                <td>{app.patient_name}</td>
                <td>{app.title}</td>
                <td>{new Date(app.date).toLocaleDateString()}</td>
                <td>{app.time}</td>
                <td>{app.status}</td>
                <td>
                  {app.status === 'Pending' && (
                    <>
                      <button
                        className="btn btn-success"
                        onClick={() => updateStatus(app.appoid, 'Completed')}
                      >
                        Mark Completed
                      </button>
                      <button
                        className="btn btn-danger ml-2"
                        onClick={() => updateStatus(app.appoid, 'Cancelled')}
                      >
                        Cancel
                      </button>
                    </>
                  )}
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
