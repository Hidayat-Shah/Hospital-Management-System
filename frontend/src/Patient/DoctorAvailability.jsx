import { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function DoctorAvailability() {
  const { doctorId } = useParams();
  const [schedule, setSchedule] = useState([]);

  useEffect(() => {
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/schedule/${doctorId}`);
      setSchedule(res.data);
    } catch (err) {
      toast.error('Failed to load schedule');
      console.error(err);
    }
  };

const handleBook = async (schedule_id) => {
  const patient_id = localStorage.getItem('patient_id');
  const token = localStorage.getItem('token'); // get the JWT

  if (!patient_id || !token) {
    toast.error('You must be logged in as a patient.');
    return;
  }

  try {
    await axios.post(
      'http://localhost:5000/api/patient/book',
      {
        patient_id,
        schedule_id,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`, // send token here
        },
      }
    );

    toast.success('Appointment booked successfully!');
    setTimeout(() => {
      fetchSchedule();
    }, 300);
  } catch (err) {
    toast.error(err.response?.data?.message || 'Booking failed');
    console.error(err);
  }
};


  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <h2 className="text-center mb-4">Doctor Availability</h2>

      {schedule.length === 0 ? (
        <div className="alert alert-warning" role="alert">
          No upcoming schedules available.
        </div>
      ) : (
        <table className="table table-bordered table-striped">
          <thead>
            <tr>
              <th>Title</th>
              <th>Date</th>
              <th>Time</th>
              <th>Max Patients</th>
              <th>Booked</th>
              <th>Available</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {schedule.map(s => (
              <tr key={s.scheduleid}>
                <td>{s.title}</td>
                <td>{s.date}</td>
                <td>{s.time}</td>
                <td>{s.nop}</td>
                <td>{s.booked_count ?? 0}</td>
                <td>{s.nop - (s.booked_count ?? 0)}</td>
                <td>
                  <button
                    className="btn btn-primary"
                    disabled={s.booked_count >= s.nop}
                    onClick={() => handleBook(s.scheduleid)}
                  >
                    {s.booked_count >= s.nop ? 'Fully Booked' : 'Book'}
                  </button>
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
