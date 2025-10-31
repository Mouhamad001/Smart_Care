import React, { useState, useEffect } from 'react';
import { FiMoon, FiSun } from 'react-icons/fi';

const ThemeToggle = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Check saved preference or system preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia(
      '(prefers-color-scheme: dark)'
    ).matches;

    if (savedTheme) {
      setIsDark(savedTheme === 'dark');
      applyTheme(savedTheme === 'dark');
    } else if (prefersDark) {
      setIsDark(true);
      applyTheme(true);
    }
  }, []);

  const applyTheme = (dark) => {
    if (dark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    applyTheme(newDark);
  };

  return (
    <div className="group relative">
      <button
        onClick={toggleTheme}
        className={`relative p-2.5 rounded-lg font-medium transition-all duration-300 flex items-center gap-2
          ${
            isDark
              ? 'bg-slate-700 text-blue-300 hover:bg-slate-600 hover:shadow-md'
              : 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100 hover:shadow-md'
          }
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {isDark ? (
          <>
            <FiSun className="w-5 h-5" />
            <span className="hidden md:inline text-xs font-semibold">
              Light
            </span>
          </>
        ) : (
          <>
            <FiMoon className="w-5 h-5" />
            <span className="hidden md:inline text-xs font-semibold">Dark</span>
          </>
        )}
      </button>

      {/* Tooltip */}
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-900 text-white text-xs rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity duration-200 pointer-events-none z-50">
        {isDark ? 'Enable Light Mode' : 'Enable Dark Mode'}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
      </div>
    </div>
  );
};

export default ThemeToggle;
