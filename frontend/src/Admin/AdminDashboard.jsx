import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import 'bootstrap/dist/css/bootstrap.min.css';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    total_doctors: 0,
    total_patients: 0,
    total_appointments: 0,
    total_specialties: 0
  });

  const [chartData, setChartData] = useState([]);
  const [specialtyData, setSpecialtyData] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7f50', '#8dd1e1', '#a4de6c'];
  const getColor = (index) => COLORS[index % COLORS.length];
  const dashboardRef = useRef(null);

  const handleDownloadPDF = async () => {
    const canvas = await html2canvas(dashboardRef.current);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const imgProps = pdf.getImageProperties(imgData);
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('admin-dashboard.pdf');
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem('token');
        const statsRes = await axios.get('http://localhost:5000/api/admin/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(statsRes.data);

        const chartRes = await axios.get('http://localhost:5000/api/admin/stats/appointments-per-day');
        setChartData(chartRes.data);

        const pieRes = await axios.get('http://localhost:5000/api/admin/stats/doctors-by-specialty');
        setSpecialtyData(pieRes.data);
      } catch (err) {
        console.error('Dashboard load error:', err);
        alert('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <p className="text-center my-4">Loading dashboard...</p>;

  return (
    <div className="container-fluid p-4">
      <h2 className="mb-4">Admin Dashboard</h2>

      <button onClick={handleDownloadPDF} className="btn btn-outline-primary mb-4">
        📄 Download as PDF
      </button>

      <div ref={dashboardRef}>
        <div className="row g-3 mb-4">
          <StatCard label="Doctors" value={stats.total_doctors} bg="primary" />
          <StatCard label="Patients" value={stats.total_patients} bg="success" />
          <StatCard label="Appointments" value={stats.total_appointments} bg="warning" />
          <StatCard label="Specialties" value={stats.total_specialties} bg="info" />
        </div>

        <h4 className="mt-4 mb-2">Appointments in the Last 7 Days</h4>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <h4 className="mt-5 mb-2">Doctors by Specialty</h4>
        <div style={{ width: '100%', height: 350 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={specialtyData}
                dataKey="count"
                nameKey="specialty"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {specialtyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getColor(index)} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, bg = "secondary" }) {
  return (
    <div className="col-md-3">
      <div className={`card text-white bg-${bg} h-100`}>
        <div className="card-body text-center">
          <h5 className="card-title">{label}</h5>
          <p className="card-text" style={{ fontSize: '2rem', fontWeight: 'bold' }}>{value}</p>
        </div>
      </div>
    </div>
  );
}
