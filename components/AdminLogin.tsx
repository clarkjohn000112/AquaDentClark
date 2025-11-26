import React, { useState } from 'react';
import { verifyAdmin } from '../utils/googleSheets';

interface AdminLoginProps {
  onLogin: () => void;
  onCancel: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin, onCancel }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoggingIn(true);

    const isValid = await verifyAdmin(username, password);

    if (isValid) {
      onLogin();
    } else {
      setError('Invalid username or password');
    }
    setIsLoggingIn(false);
  };

  return (
    <div className="w-full max-w-sm mx-auto bg-white p-8 rounded-2xl shadow-xl border border-[#A4D6E1]">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-[#2C3E50]">Admin Login</h2>
        <p className="text-sm text-gray-500 mt-2">Sign in to access patient records</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100 animate-pulse">
            {error}
          </div>
        )}
        
        <div>
          <label className="block text-sm font-medium text-[#2C3E50] mb-1">Username</label>
          <input
            type="text"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4E8C8C] outline-none"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username"
            required
            disabled={isLoggingIn}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#2C3E50] mb-1">Password</label>
          <input
            type="password"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4E8C8C] outline-none"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
            disabled={isLoggingIn}
          />
        </div>

        <button
          type="submit"
          disabled={isLoggingIn}
          className={`w-full text-white font-semibold py-2.5 rounded-lg transition-colors mt-2 flex justify-center items-center ${
            isLoggingIn ? 'bg-[#2C3E50] cursor-wait' : 'bg-[#2C3E50] hover:bg-[#1a252f]'
          }`}
        >
          {isLoggingIn ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Verifying...
            </>
          ) : (
            'Sign In'
          )}
        </button>
        
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoggingIn}
          className="w-full text-gray-500 hover:text-[#4E8C8C] text-sm font-medium py-2 transition-colors disabled:opacity-50"
        >
          Back to Website
        </button>
      </form>
    </div>
  );
};

export default AdminLogin;