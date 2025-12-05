import 'bootstrap/dist/css/bootstrap.min.css';
import { useEffect, useState } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import '../App.css';

export default function Home() {
  const fullText = 'Welcome to Our Medical Services';
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    AOS.init({ duration: 1000 });

    let index = 0;
    let deleting = false;
    let text = '';
    let timeout;

    const tick = () => {
      if (!deleting) {
        // Typing mode
        text += fullText[index];
        setDisplayedText(text);
        index++;

        if (index === fullText.length) {
          // Pause before deleting
          timeout = setTimeout(() => {
            deleting = true;
            tick();
          }, 1000);
        } else {
          timeout = setTimeout(tick, 80);
        }
      } else {
        // Deleting mode
        text = text.slice(0, -1);
        setDisplayedText(text);

        if (text.length === 0) {
          deleting = false;
          index = 0;
          timeout = setTimeout(tick, 500); // pause before typing again
        } else {
          timeout = setTimeout(tick, 40); // faster deleting speed
        }
      }
    };

    tick();

    return () => clearTimeout(timeout);
  }, []);

  return (
    <div className="overflow-hidden w-100">
      {/* Hero Section */}
      <div
        className="position-relative text-white w-100"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.6)), url("/hospitalimg.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 15px',
        }}
      >
        <div
          className="text-center p-4"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            borderRadius: '10px',
            maxWidth: '100%',
          }}
          data-aos="zoom-in"
        >
          <h1 className="display-3 fw-bold typing-text">
            {displayedText}
            <span className="cursor">|</span>
          </h1>
          <p className="lead mt-3 fs-4">
            Secure, efficient, and role-based healthcare platform for Admins,
            Doctors, and Patients.
          </p>
        </div>
      </div>  {/* <-- Close the hero image container here */}

      {/* Features Section */}
      <div className="container py-5">
        <h2 className="text-center mb-5 fw-semibold" data-aos="fade-up">
          Our Key Features
        </h2>
        <div className="row g-4">
          <div className="col-md-4" data-aos="fade-right">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-body text-center">
                <h5 className="card-title text-success fs-4 mb-3">
                  🗓 Appointment Booking
                </h5>
                <p className="card-text">
                  Easily schedule, view, and manage appointments with doctors.
                </p>
              </div>
            </div>
          </div>

          <div className="col-md-4" data-aos="fade-up">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-body text-center">
                <h5 className="card-title text-danger fs-4 mb-3">
                  🩺 Doctor Scheduling
                </h5>
                <p className="card-text">
                  Manage doctor availability and assignments with ease.
                </p>
              </div>
            </div>
          </div>

          <div className="col-md-4" data-aos="fade-left">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-body text-center">
                <h5 className="card-title text-primary fs-4 mb-3">
                  📁 Patient Records
                </h5>
                <p className="card-text">
                  Secure access to comprehensive patient medical histories.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}