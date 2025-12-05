// Load environment variables
require('dotenv').config();

const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET_KEY = process.env.SECRET_KEY;


// Middleware
app.use(bodyParser.json());
app.use(cors());

// MySQL connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});
const promiseDb = db.promise();

db.connect(err => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    process.exit(1);
  }
  console.log('Connected to MySQL');
});


// ==============================================
// ✅ FORGOT PASSWORD
app.post('/api/forgot-password', async (req, res) => {
  const { email, role } = req.body;
  if (!email || !role) return res.status(400).json({ message: 'Email and role required' });

  const table = role === 'admin' ? 'admin' : role === 'doctor' ? 'doctor' : 'patient';

  try {
    const [users] = await promiseDb.query(`SELECT * FROM ${table} WHERE email = ?`, [email]);
    if (!users.length) return res.status(404).json({ message: 'No user found with this email' });

    const token = crypto.randomBytes(20).toString('hex');
    const resetLink = `http://localhost:5173/reset-password/${role}/${token}?email=${encodeURIComponent(email)}`;

    // ✅ Setup nodemailer transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,      // your Gmail
        pass: process.env.EMAIL_PASS       // app password
      }
    });

    await transporter.sendMail({
      to: email,
      subject: 'Password Reset Link',
      html: `<p>Hello,<br/><br/>Click <a href="${resetLink}">here</a> to reset your password.<br/>This link expires in 15 minutes.</p>`
    });

    res.json({ message: 'Reset link sent to your email.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error sending email' });
  }
});


// ==============================================
// ✅ RESET PASSWORD
app.post('/api/reset-password', async (req, res) => {
  const { email, role, password } = req.body;
  if (!email || !role || !password) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const table = role === 'admin' ? 'admin' : role === 'doctor' ? 'doctor' : 'patient';

  try {
    const hashed = await bcrypt.hash(password, 10);
    await promiseDb.query(`UPDATE ${table} SET password = ? WHERE email = ?`, [hashed, email]);
    res.json({ message: 'Password has been reset successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error resetting password' });
  }
});





// Utility function to handle login
async function handleLogin(req, res, role, table, idField) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const [rows] = await promiseDb.query(`SELECT * FROM ${table} WHERE email = ?`, [email]);
    if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user[idField], role }, SECRET_KEY, { expiresIn: '1h' });
    res.json({ token, role, user });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}

// LOGIN Route
app.post('/api/login', async (req, res) => {
  const { email, password, role } = req.body;
  let table = '', idField = '';

  switch (role) {
    case 'admin': table = 'admin'; idField = 'id'; break;
    case 'doctor': table = 'doctor'; idField = 'docid'; break;
    case 'patient': table = 'patient'; idField = 'pid'; break;
    default: return res.status(400).json({ message: 'Invalid role' });
  }

  await handleLogin(req, res, role, table, idField); // ✅ Add this call
});

// REGISTER Doctor
app.post('/api/register/doctor', async (req, res) => {
  const { email, name, password, nic, tel, specialty_id } = req.body;

  if (!email || !name || !password || !nic || !tel || !specialty_id) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);
    await promiseDb.query(
      'INSERT INTO doctor (email, name, password, nic, tel, specialty_id) VALUES (?, ?, ?, ?, ?, ?)',
      [email, name, hashed, nic, tel, specialty_id]
    );
    await promiseDb.query('INSERT INTO webuser (email, usertype) VALUES (?, ?)', [email, 'd']);
    res.json({ message: 'Doctor registered successfully' });
  } catch (err) {
    console.error('Doctor register error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// REGISTER Patient
app.post('/api/register/patient', async (req, res) => {
  const { email, name, password, address, nic, dob, tel } = req.body;
  try {
    const [existing] = await promiseDb.query('SELECT * FROM patient WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await promiseDb.query(
      `INSERT INTO patient (email, name, password, address, nic, dob, tel)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [email, name, hashedPassword, address, nic, dob, tel]
    );
    await promiseDb.query('INSERT INTO webuser (email, usertype) VALUES (?, ?)', [email, 'p']);

    res.status(201).json({ message: 'Patient registered successfully' });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// REGISTER Admin
app.post('/api/register/admin', async (req, res) => {
  const { email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await promiseDb.query('INSERT INTO admin (email, password) VALUES (?, ?)', [email, hashedPassword]);
    await promiseDb.query('INSERT INTO webuser (email, usertype) VALUES (?, ?)', [email, 'a']);
    res.json({ message: 'Admin registered successfully' });
  } catch (err) {
    console.error('Admin register error:', err);
    res.status(500).json({ message: err.message });
  }
});



























// Load specialties
app.get('/api/specialties', async (req, res) => {
  try {
    const [rows] = await promiseDb.query('SELECT id, sname FROM specialties');
    console.log('Fetched specialties:', rows);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching specialties:', err);
    res.status(500).json({ message: 'Server error fetching specialties', error: err.message });
  }
});

app.get('/api/schedule/:doctor_id', async (req, res) => {
  const { doctor_id } = req.params;
  try {
    const [schedules] = await promiseDb.query(
      'SELECT * FROM schedule WHERE doctor_id = ? AND date >= CURDATE() ORDER BY date, time',
      [doctor_id]
    );
    res.json(schedules);
  } catch (err) {
    console.error('Error fetching doctor schedule:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin Dashboard - Get system statistics
app.get('/api/admin/dashboard', async (req, res) => {
  try {
    const [doctorCount] = await promiseDb.query('SELECT COUNT(*) AS total_doctors FROM doctor');
    const [patientCount] = await promiseDb.query('SELECT COUNT(*) AS total_patients FROM patient');
    const [appointmentCount] = await promiseDb.query('SELECT COUNT(*) AS total_appointments FROM appointment');
    const [specialtyCount] = await promiseDb.query('SELECT COUNT(*) AS total_specialties FROM specialties');

    res.json({
      total_doctors: doctorCount[0].total_doctors,
      total_patients: patientCount[0].total_patients,
      total_appointments: appointmentCount[0].total_appointments,
      total_specialties: specialtyCount[0].total_specialties
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ message: 'Failed to load dashboard stats' });
  }
});

app.get('/api/admin/doctors', async (req, res) => {
  try {
    const [rows] = await promiseDb.query(`
      SELECT d.docid, d.name, d.email, d.nic, d.tel, s.sname AS specialty
      FROM doctor d
      LEFT JOIN specialties s ON d.specialty_id = s.id
      ORDER BY d.docid DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching doctors:', err);
    res.status(500).json({ message: 'Error fetching doctors' });
  }
});

app.delete('/api/admin/doctors/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // Get email for webuser table
    const [[doctor]] = await promiseDb.query('SELECT email FROM doctor WHERE docid = ?', [id]);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    await promiseDb.query('DELETE FROM doctor WHERE docid = ?', [id]);
    await promiseDb.query('DELETE FROM webuser WHERE email = ?', [doctor.email]);

    res.json({ message: 'Doctor deleted successfully' });
  } catch (err) {
    console.error('Error deleting doctor:', err);
    res.status(500).json({ message: 'Failed to delete doctor' });
  }
});

// Admin - Update Doctor Info
app.put('/api/admin/doctors/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, nic, tel, specialty_id } = req.body;

  try {
    const [[existing]] = await promiseDb.query('SELECT * FROM doctor WHERE docid = ?', [id]);
    if (!existing) return res.status(404).json({ message: 'Doctor not found' });

    // Update doctor details
    await promiseDb.query(
      `UPDATE doctor SET name = ?, email = ?, nic = ?, tel = ?, specialty_id = ? WHERE docid = ?`,
      [name, email, nic, tel, specialty_id, id]
    );

    // Also update email in webuser if email changed
    if (existing.email !== email) {
      await promiseDb.query('UPDATE webuser SET email = ? WHERE email = ?', [email, existing.email]);
    }

    res.json({ message: 'Doctor updated successfully' });
  } catch (err) {
    console.error('Error updating doctor:', err);
    res.status(500).json({ message: 'Failed to update doctor' });
  }
});

// Admin - Add Schedule for Doctor
app.post('/api/admin/schedule', async (req, res) => {
  const { doctor_id, title, date, time, nop } = req.body;

  if (!doctor_id || !title || !date || !time || !nop) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    await promiseDb.query(
      'INSERT INTO schedule (doctor_id, title, date, time, nop) VALUES (?, ?, ?, ?, ?)',
      [doctor_id, title, date, time, nop]
    );
    res.status(201).json({ message: 'Schedule added successfully' });
  } catch (err) {
    console.error('Error adding schedule:', err);
    res.status(500).json({ message: 'Failed to add schedule' });
  }
});

app.post('/api/admin/specialties', async (req, res) => {
  const { sname } = req.body;
  if (!sname) return res.status(400).json({ message: 'Specialty name is required' });

  try {
    const [existing] = await promiseDb.query('SELECT * FROM specialties WHERE sname = ?', [sname]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Specialty already exists' });
    }

    await promiseDb.query('INSERT INTO specialties (sname) VALUES (?)', [sname]);
    res.status(201).json({ message: 'Specialty added successfully' });
  } catch (err) {
    console.error('Error adding specialty:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/specialties', async (req, res) => {
  try {
    const [rows] = await promiseDb.query('SELECT id, sname FROM specialties');
    res.json(rows);
  } catch (err) {
    console.error('Error fetching specialties:', err);
    res.status(500).json({ message: 'Server error fetching specialties', error: err.message });
  }
});

// Admin - View All Appointments
app.get('/api/admin/appointments', async (req, res) => {
  try {
    const [rows] = await promiseDb.query(`
      SELECT 
        a.appoid,
        a.appodate,
        p.name AS patient_name,
        d.name AS doctor_name,
        s.title,
        s.date,
        s.time
      FROM appointment a
      JOIN patient p ON a.patient_id = p.pid
      JOIN schedule s ON a.schedule_id = s.scheduleid
      JOIN doctor d ON s.doctor_id = d.docid
      ORDER BY s.date DESC, s.time DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching appointments:', err);
    res.status(500).json({ message: 'Failed to load appointments' });
  }
});


// Admin - View All Doctor Schedules
app.get('/api/admin/schedules', async (req, res) => {
  try {
    const [rows] = await promiseDb.query(`
      SELECT 
        s.scheduleid,
        d.name AS doctor_name,
        s.title,
        s.date,
        s.time,
        s.nop,
        (
          SELECT COUNT(*) 
          FROM appointment a 
          WHERE a.schedule_id = s.scheduleid
        ) AS booked_count
      FROM schedule s
      JOIN doctor d ON s.doctor_id = d.docid
      ORDER BY s.date DESC, s.time DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching schedules with counts:', err);
    res.status(500).json({ message: 'Failed to fetch schedules' });
  }
});

app.get('/api/admin/patients', async (req, res) => {
  try {
    const [rows] = await promiseDb.query(`
      SELECT pid, name, email, nic, tel, address, dob
      FROM patient
      ORDER BY name
    `);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching patients:', err);
    res.status(500).json({ message: 'Failed to load patients' });
  }
});

app.get('/api/admin/patients/:id/appointments', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await promiseDb.query(`
      SELECT 
        a.appoid,
        a.appodate,
        s.title,
        s.date AS schedule_date,
        s.time,
        d.name AS doctor_name
      FROM appointment a
      JOIN schedule s ON a.schedule_id = s.scheduleid
      JOIN doctor d ON s.doctor_id = d.docid
      WHERE a.patient_id = ?
      ORDER BY s.date DESC, s.time DESC
    `, [id]);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching appointment history:', err);
    res.status(500).json({ message: 'Failed to fetch appointment history' });
  }
});



// Admin - Delete a Doctor's Schedule
app.delete('/api/admin/schedules/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await promiseDb.query('DELETE FROM schedule WHERE scheduleid = ?', [id]);
    res.json({ message: 'Schedule deleted successfully' });
  } catch (err) {
    console.error('Error deleting schedule:', err);
    res.status(500).json({ message: 'Failed to delete schedule' });
  }
});

// Admin - Update Doctor Schedule
app.put('/api/admin/schedules/:id', async (req, res) => {
  const { id } = req.params;
  const { title, date, time, nop } = req.body;

  if (!title || !date || !time || !nop) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    await promiseDb.query(
      `UPDATE schedule SET title = ?, date = ?, time = ?, nop = ? WHERE scheduleid = ?`,
      [title, date, time, nop, id]
    );
    res.json({ message: 'Schedule updated successfully' });
  } catch (err) {
    console.error('Error updating schedule:', err);
    res.status(500).json({ message: 'Failed to update schedule' });
  }
});


// Get doctor profile
app.get('/api/doctor/profile/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await promiseDb.query(
      'SELECT docid, name, email, tel, nic, specialty_id FROM doctor WHERE docid = ?',
      [id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Doctor not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Fetch profile error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update doctor profile
app.put('/api/doctor/profile/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, tel, nic } = req.body;
  try {
    await promiseDb.query(
      'UPDATE doctor SET name = ?, email = ?, tel = ?, nic = ? WHERE docid = ?',
      [name, email, tel, nic, id]
    );
    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get doctor schedule
app.get('/api/schedule/:doctor_id', async (req, res) => {
  const { doctor_id } = req.params;
  const [schedules] = await promiseDb.query(
    'SELECT * FROM schedule WHERE doctor_id = ? AND date >= CURDATE() ORDER BY date, time',
    [doctor_id]
  );
  res.json(schedules);
});

app.get('/api/doctor/:id/appointments', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await promiseDb.query(`
      SELECT 
        a.appoid, a.appodate, a.status,
        p.name AS patient_name,
        s.title, s.date, s.time
      FROM appointment a
      JOIN patient p ON a.patient_id = p.pid
      JOIN schedule s ON a.schedule_id = s.scheduleid
      WHERE s.doctor_id = ?
      ORDER BY s.date DESC, s.time DESC
    `, [id]);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching appointments:', err);
    res.status(500).json({ message: 'Failed to fetch appointments' });
  }
});

app.put('/api/appointments/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['Completed', 'Cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  try {
    await promiseDb.query('UPDATE appointment SET status = ? WHERE appoid = ?', [status, id]);
    res.json({ message: 'Status updated successfully' });
  } catch (err) {
    console.error('Status update error:', err);
    res.status(500).json({ message: 'Failed to update status' });
  }
});

app.get('/api/doctor/:id/patients', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await promiseDb.query(`
      SELECT DISTINCT p.pid, p.name, p.email, p.nic, p.tel
      FROM appointment a
      JOIN patient p ON a.patient_id = p.pid
      JOIN schedule s ON a.schedule_id = s.scheduleid
      WHERE s.doctor_id = ?
    `, [id]);

    res.json(rows);
  } catch (err) {
    console.error('Error fetching patients for doctor:', err);
    res.status(500).json({ message: 'Failed to fetch patients' });
  }
});

app.get('/api/admin/patients/:id/appointments', async (req, res) => {
  const { id } = req.params;
  const [rows] = await promiseDb.query(`
    SELECT  
      a.appoid, a.appodate,
      s.title, s.date AS schedule_date, s.time,
      d.name AS doctor_name
    FROM appointment a
    JOIN schedule s ON a.schedule_id = s.scheduleid
    JOIN doctor d ON s.doctor_id = d.docid
    WHERE a.patient_id = ?
    ORDER BY s.date DESC, s.time DESC
  `, [id]);
  res.json(rows);
});

// patient module 
// Get doctors by specialty ID
app.get('/api/patient/doctors/:specialty_id', async (req, res) => {
  const { specialty_id } = req.params;

  try {
    const [rows] = await promiseDb.query(
      'SELECT docid, name, email, tel FROM doctor WHERE specialty_id = ?',
      [specialty_id]
    );
    res.json(rows);
  } catch (err) {
    console.error('Error fetching doctors:', err);
    res.status(500).json({ message: 'Failed to fetch doctors' });
  }
});


app.get('/api/schedule/:doctor_id', async (req, res) => {
  const { doctor_id } = req.params;
  try {
    const [schedules] = await promiseDb.query(
      `SELECT 
        s.scheduleid,
        s.title,
        s.date,
        s.time,
        s.nop,
        (
          SELECT COUNT(*) 
          FROM appointment a 
          WHERE a.schedule_id = s.scheduleid
        ) AS booked_count
      FROM schedule s
      WHERE s.doctor_id = ? AND s.date >= CURDATE()
      ORDER BY s.date, s.time`,
      [doctor_id]
    );
    res.json(schedules);
  } catch (err) {
    console.error('Error fetching doctor schedule:', err);
    res.status(500).json({ message: 'Server error' });
  }
});



// Book an appointment
app.post('/api/patient/book', async (req, res) => {
  const { patient_id, schedule_id } = req.body;

  if (!patient_id || !schedule_id) {
    return res.status(400).json({ message: 'Missing patient or schedule ID' });
  }

  try {
    // Check if schedule exists and has available slots
    const [[schedule]] = await promiseDb.query(
      `SELECT nop, 
              (SELECT COUNT(*) FROM appointment WHERE schedule_id = ?) AS booked
       FROM schedule WHERE scheduleid = ?`,
      [schedule_id, schedule_id]
    );

    if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
    if (schedule.booked >= schedule.nop) return res.status(400).json({ message: 'No available slots' });

    // Check if already booked
    const [existing] = await promiseDb.query(
      'SELECT * FROM appointment WHERE patient_id = ? AND schedule_id = ?',
      [patient_id, schedule_id]
    );
    if (existing.length > 0) {
      return res.status(400).json({ message: 'You have already booked this schedule' });
    }

    // Insert appointment
    await promiseDb.query(
      'INSERT INTO appointment (patient_id, schedule_id, appodate) VALUES (?, ?, CURDATE())',
      [patient_id, schedule_id]
    );

    res.status(201).json({ message: 'Appointment booked successfully' });
  } catch (err) {
    console.error('Booking error:', err);
    res.status(500).json({ message: 'Failed to book appointment' });
  }
});

app.get('/api/patient/:patient_id/appointments', async (req, res) => {
  const { patient_id } = req.params;

  try {
    const [appointments] = await promiseDb.query(
      `SELECT 
         a.appoid,
         a.appodate,
         s.title,
         s.date AS schedule_date,
         s.time,
         d.name AS doctor_name
       FROM appointment a
       JOIN schedule s ON a.schedule_id = s.scheduleid
       JOIN doctor d ON s.doctor_id = d.docid
       WHERE a.patient_id = ?
       ORDER BY s.date DESC, s.time DESC`,
      [patient_id]
    );

    res.json(appointments);
  } catch (err) {
    console.error('Error fetching patient appointments:', err);
    res.status(500).json({ message: 'Server error' });
  }
});
app.delete('/api/patient/appointment/:appoid', async (req, res) => {
  const { appoid } = req.params;

  try {
    // Check if appointment exists and is in the future
    const [[appointment]] = await promiseDb.query(
      `SELECT a.appoid, s.date 
       FROM appointment a
       JOIN schedule s ON a.schedule_id = s.scheduleid
       WHERE a.appoid = ?`,
      [appoid]
    );

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const today = new Date().toISOString().split('T')[0];
    const appointmentDate = new Date(appointment.date).toISOString().split('T')[0];

    if (appointmentDate < today) {
      return res.status(400).json({ message: 'Cannot cancel past appointments' });
    }

    await promiseDb.query('DELETE FROM appointment WHERE appoid = ?', [appoid]);
    res.json({ message: 'Appointment cancelled successfully' });

  } catch (err) {
    console.error('Error cancelling appointment:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

//dashbords
app.get('/api/doctor/:id/dashboard', async (req, res) => {
  const { id } = req.params;
  try {
    const [appointments] = await promiseDb.query(`
      SELECT a.appoid, p.name AS patient_name, s.title, s.date, s.time
      FROM appointment a
      JOIN patient p ON a.patient_id = p.pid
      JOIN schedule s ON a.schedule_id = s.scheduleid
      WHERE s.doctor_id = ? AND s.date = CURDATE()
      ORDER BY s.time
    `, [id]);

    const [schedules] = await promiseDb.query(`
      SELECT * FROM schedule
      WHERE doctor_id = ? AND date >= CURDATE()
      ORDER BY date, time
    `, [id]);

    res.json({ today_appointments: appointments, upcoming_schedules: schedules });
  } catch (err) {
    res.status(500).json({ message: 'Dashboard error', error: err.message });
  }
});

app.get('/api/patient/:id/dashboard', async (req, res) => {
  const { id } = req.params;
  try {
    const [appointments] = await promiseDb.query(`
      SELECT a.appoid, d.name AS doctor_name, s.title, s.date, s.time
      FROM appointment a
      JOIN schedule s ON a.schedule_id = s.scheduleid
      JOIN doctor d ON s.doctor_id = d.docid
      WHERE a.patient_id = ? AND s.date >= CURDATE()
      ORDER BY s.date, s.time
    `, [id]);

    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Patient dashboard error', error: err.message });
  }
});

app.get('/api/admin/stats/appointments-per-day', async (req, res) => {
  try {
    const [rows] = await promiseDb.query(`
      SELECT DATE(s.date) AS day, COUNT(*) AS count
      FROM appointment a
      JOIN schedule s ON a.schedule_id = s.scheduleid
      WHERE s.date >= CURDATE() - INTERVAL 6 DAY
      GROUP BY day
      ORDER BY day ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching appointment stats:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

//Doctors by Specialty" pie chart
app.get('/api/admin/stats/doctors-by-specialty', async (req, res) => {
  try {
    const [rows] = await promiseDb.query(`
      SELECT s.sname AS specialty, COUNT(*) AS count
      FROM doctor d
      JOIN specialties s ON d.specialty_id = s.id
      GROUP BY s.sname
    `);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching doctor specialty stats:', err);
    res.status(500).json({ message: 'Server error' });
  }
});







































// ==============================================
// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
