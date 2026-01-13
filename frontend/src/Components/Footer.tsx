import React from 'react';
import './Footer.css';

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      © 2026 MyApp. All rights reserved. | 
      <a href="/terms">Terms</a> | 
      <a href="/privacy">Privacy</a>
    </footer>
  );
};

export default Footer;
