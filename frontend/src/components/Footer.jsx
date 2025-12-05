// components/Footer.js
export default function Footer() {
    return (
      <footer style={{
        backgroundColor: '#004466',
        color: 'white',
        padding: '1rem',
        textAlign: 'center',
        position: 'relative',
        marginTop: 'auto'
      }}>
        © {new Date().getFullYear()} Hospital Management System. All rights reserved.
      </footer>
    );
  }
  