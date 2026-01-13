import React from 'react';
import Header from './Components/Header';
import Footer from './Components/Footer';
import './Layout.css';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="layout">
      <header>
        <Header />
      </header>

      <main className="layout-main">
        {children} {/* Any card, auth page, profile container */}
      </main>

      <footer className="layout-footer">
        <Footer />
      </footer>
    </div>
  );
};

export default Layout;
