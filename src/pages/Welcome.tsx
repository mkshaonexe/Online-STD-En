// To use this page, install dependencies:
// npm install react-globe.gl three

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Welcome = () => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  // Theme-based style helpers
  const isAshan = theme === 'ash' || theme === 'ashan';
  const isDark = theme === 'dark' || isAshan;

  return (
    <div
      className="min-h-screen min-w-screen flex flex-col items-center justify-center"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        background: isAshan
          ? 'linear-gradient(135deg, #f5e9e2 0%, #e0c3fc 100%)'
          : isDark
          ? 'linear-gradient(135deg, #232526 0%, #414345 100%)'
          : 'linear-gradient(135deg, #f8fafc 0%, #e0e7ef 100%)',
        color: isDark ? '#fff' : '#222',
        transition: 'background 0.3s, color 0.3s',
        width: '100vw',
        height: '100vh',
        minHeight: '100vh',
        minWidth: '100vw',
        overflow: 'auto',
      }}
    >
      <div
        className="flex flex-col items-center justify-center"
        style={{
          background: isDark ? 'rgba(30,30,40,0.95)' : 'rgba(255,255,255,0.95)',
          borderRadius: '1.5rem',
          boxShadow: isDark
            ? '0 8px 40px 0 rgba(0,0,0,0.45)'
            : '0 8px 40px 0 rgba(120,120,180,0.10)',
          padding: '2.5rem 2.5rem 2rem 2.5rem',
          minWidth: 280,
          maxWidth: 340,
          marginBottom: '2.5rem',
        }}
      >
        <h1
          className="text-2xl font-bold mb-4"
          style={{ color: isAshan ? '#7f53ac' : isDark ? '#fff' : '#222', letterSpacing: '0.01em' }}
        >
          Stuck !
        </h1>
        <img
          src="/g@ezgif-471daa89a5323f.gif"
          alt="Welcome"
          className="object-contain mb-2"
          style={{
            width: '220px',
            height: '220px',
            borderRadius: '1rem',
            boxShadow: isDark ? '0 4px 24px #0008' : '0 4px 24px #ccc8',
            background: isDark ? '#232526' : '#f3f4f6',
            marginBottom: '1.2rem',
            display: 'block',
          }}
        />
      </div>
      {/* Buttons */}
      <div className="flex gap-6 mt-2">
        <button
          className={`welcome-btn px-8 py-3 text-lg rounded-xl font-semibold shadow-lg focus:outline-none transition-all duration-200 ${
            isAshan
              ? 'bg-[#7f53ac] text-white hover:bg-[#5e3370]'
              : isDark
              ? 'bg-orange-500 text-white hover:bg-orange-600'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
          style={{ minWidth: 120, fontSize: '1.1rem', letterSpacing: '0.01em' }}
          onClick={() => navigate('/login')}
        >
          Login
        </button>
        <button
          className={`welcome-btn px-8 py-3 text-lg rounded-xl font-semibold shadow-lg focus:outline-none transition-all duration-200 ${
            isAshan
              ? 'bg-[#f7971e] text-white hover:bg-[#c96b00]'
              : isDark
              ? 'bg-gray-700 text-white hover:bg-gray-900'
              : 'bg-gray-700 text-white hover:bg-gray-900'
          }`}
          style={{ minWidth: 120, fontSize: '1.1rem', letterSpacing: '0.01em' }}
          onClick={() => navigate('/register')}
        >
          Register
        </button>
      </div>
      <style>{`
        @media (max-width: 480px) {
          .welcome-btn {
            padding: 0.5rem 1rem !important;
            font-size: 1rem !important;
            min-width: 80px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Welcome; 