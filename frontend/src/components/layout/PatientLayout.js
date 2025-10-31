import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import PatientNavbar from './PatientNavbar';
import Footer from './Footer';

const PatientLayout = ({ children }) => {
  const { isDark } = useTheme();

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'
      }`}
    >
      <PatientNavbar />
      <main className={`flex-1 p-6 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default PatientLayout;
