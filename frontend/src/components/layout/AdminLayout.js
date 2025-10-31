import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import Header from './Header';
import AdminFooter from './AdminFooter';

/**
 * AdminLayout Component
 * Specialized layout for admin dashboard without sidebar
 * Uses AdminFooter instead of regular Footer for minimal, admin-focused design
 */
const AdminLayout = ({ children }) => {
  const { isDark } = useTheme();

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'
      }`}
    >
      <Header />
      <main className={`flex-1 p-6 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        {children}
      </main>
      <AdminFooter />
    </div>
  );
};

export default AdminLayout;
