import React, { useRef } from 'react';
import './Contact.css';
import { FaPhone, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';
import emailjs from '@emailjs/browser';

const Contact = () => {
  const form = useRef();

  const sendEmail = (e) => {
    e.preventDefault();

    emailjs
      .sendForm(
        'service_dh7e96t',        // ✅ Your EmailJS Service ID
        'template_f93vto9',       // 🔁 Replace with your actual Template ID
        form.current,
        'YyYVPveushgHDVdYe'         // 🔁 Replace with your actual Public Key
      )
      .then(
        () => {
          alert('Message sent successfully!');
          form.current.reset();
        },
        (error) => {
          console.error('FAILED...', error.text);
          alert('Failed to send message. Please try again later.');
        }
      );
  };

  return (
    <div className="contact-container">
      <h2 className="contact-title">Contact Us</h2>

      <div className="contact-content">
        {/* Left Side: Contact Info */}
        <div className="contact-info">
          <h4>Get in Touch</h4>
          <p><FaMapMarkerAlt className="icon" /> 123 Medical Street, Health City, Country</p>
          <p><FaPhone className="icon" /> +1 (555) 123-4567</p>
          <p><FaEnvelope className="icon" /> support@medicinesdms.com</p>
        </div>

        {/* Right Side: Contact Form with EmailJS */}
        <form ref={form} onSubmit={sendEmail} className="contact-form">
          <input type="text" name="user_name" placeholder="Your Name" required />
          <input type="email" name="user_email" placeholder="Your Email" required />
          <textarea name="message" rows="5" placeholder="Your Message" required></textarea>
          <button type="submit" className="btn-submit">Send Message</button>
        </form>
      </div>
    </div>
  );
};

export default Contact;
