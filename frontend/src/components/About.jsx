import 'bootstrap/dist/css/bootstrap.min.css';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { useEffect } from 'react';

export default function About() {
  useEffect(() => {
    AOS.init({ duration: 1000 });
  }, []);

  return (
    <div className="container py-5">
      {/* Overview */}
      <section className="mb-5" data-aos="fade-up">
        <h2 className="fw-bold text-center mb-3">About Our Hospital Management System</h2>
        <p className="fs-5 text-center text-muted">
          Our HMS is designed to simplify and digitize the daily operations of modern hospitals —
          from scheduling to records, offering a unified solution for administrators, doctors, and patients.
        </p>
      </section>

      {/* Mission and Vision */}
      <section className="row mb-5" data-aos="fade-right">
        <div className="col-md-6">
          <h4 className="fw-semibold">🎯 Our Mission</h4>
          <p>
            To revolutionize healthcare management by providing hospitals with an all-in-one
            digital solution that enhances operational efficiency, data security, and patient care.
          </p>
        </div>
        <div className="col-md-6" data-aos="fade-left">
          <h4 className="fw-semibold">🌟 Our Vision</h4>
          <p>
            Empower every hospital with intelligent tools to deliver timely and personalized care
            to patients while maintaining smooth backend operations.
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="mb-5" data-aos="fade-up">
        <h4 className="fw-semibold mb-3">🔍 Key System Features</h4>
        <ul className="list-group list-group-flush">
          <li className="list-group-item">✅ Secure login for Admins, Doctors, and Patients</li>
          <li className="list-group-item">📅 Real-time appointment scheduling</li>
          <li className="list-group-item">👨‍⚕️ Doctor availability and department management</li>
          <li className="list-group-item">📝 Easy access to patient medical history</li>
          <li className="list-group-item">📊 Dashboard for monitoring activities and data</li>
          <li className="list-group-item">📬 Email notifications and alerts (optional)</li>
        </ul>
      </section>

      {/* Role-specific benefits */}
      <section className="mb-5" data-aos="fade-up">
        <h4 className="fw-semibold mb-4 text-center">Who Benefits From Our System?</h4>
        <div className="row g-4">
          <div className="col-md-4" data-aos="zoom-in">
            <div className="card border-0 shadow h-100">
              <div className="card-body text-center">
                <h5 className="card-title text-primary">👩‍💼 Admins</h5>
                <p className="card-text">
                  Manage users, doctors, and appointments. Oversee reports and monitor system performance.
                </p>
              </div>
            </div>
          </div>
          <div className="col-md-4" data-aos="zoom-in" data-aos-delay="100">
            <div className="card border-0 shadow h-100">
              <div className="card-body text-center">
                <h5 className="card-title text-success">🩺 Doctors</h5>
                <p className="card-text">
                  View appointments, access patient history, and update medical reports easily.
                </p>
              </div>
            </div>
          </div>
          <div className="col-md-4" data-aos="zoom-in" data-aos-delay="200">
            <div className="card border-0 shadow h-100">
              <div className="card-body text-center">
                <h5 className="card-title text-danger">👨‍⚕️ Patients</h5>
                <p className="card-text">
                  Book appointments, access prescriptions, and stay updated with notifications.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="text-center mt-5" data-aos="fade-up">
        <h4 className="fw-semibold mb-3">Ready to Digitize Your Hospital?</h4>
        <p className="fs-5 text-muted">
          Contact us to schedule a demo or request onboarding support.
        </p>
        <a href="/contact" className="btn btn-primary px-4 py-2">
          Get in Touch
        </a>
      </section>
    </div>
  );
}
