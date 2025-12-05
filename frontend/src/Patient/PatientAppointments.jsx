import { useEffect, useState } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function PatientAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const patient_id = localStorage.getItem('patient_id');
    if (!patient_id) {
      toast.error('You must be logged in.');
      return;
    }

    fetchAppointments(patient_id);
  }, []);

  const fetchAppointments = async (patient_id) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/patient/${patient_id}/appointments`);
      setAppointments(res.data);
    } catch (err) {
      toast.error('Failed to load appointments');
    }
  };

  const handleCancel = async (appoid) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;

    try {
      await axios.delete(`http://localhost:5000/api/patient/appointment/${appoid}`);
      toast.success('Appointment cancelled');
      const patient_id = localStorage.getItem('patient_id');
      fetchAppointments(patient_id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancellation failed');
    }
  };

  const getStatus = (scheduleDate) => {
    const today = new Date().toISOString().split('T')[0];
    return scheduleDate >= today ? 'Upcoming' : 'Past';
  };

  const filteredAppointments = appointments.filter(a => {
    const status = getStatus(a.schedule_date);
    return filter === 'All' || filter === status;
  });

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <h2 className="text-center mb-4">Your Appointment History</h2>

      <div className="mb-3">
        <label>
          Filter by Status: &nbsp;
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="form-select w-auto">
            <option value="All">All</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Past">Past</option>
          </select>
        </label>
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="alert alert-warning" role="alert">
          No {filter.toLowerCase()} appointments.
        </div>
      ) : (
        <table className="table table-bordered table-striped">
          <thead>
            <tr>
              <th>Appointment ID</th>
              <th>Doctor</th>
              <th>Title</th>
              <th>Appointment Date</th>
              <th>Time</th>
              <th>Booked On</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredAppointments.map(a => (
              <tr key={a.appoid}>
                <td>{a.appoid}</td>
                <td>{a.doctor_name}</td>
                <td>{a.title}</td>
                <td>{a.schedule_date}</td>
                <td>{a.time}</td>
                <td>{a.appodate}</td>
                <td>{getStatus(a.schedule_date)}</td>
                <td>
                  {getStatus(a.schedule_date) === 'Upcoming' && (
                    <button
                      className="btn btn-danger"
                      onClick={() => handleCancel(a.appoid)}
                    >
                      Cancel
                    </button>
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
