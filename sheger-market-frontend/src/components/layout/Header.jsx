// src/components/layout/Header.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-2xl font-bold text-sheger-primary">
            Sheger Market
          </Link>
          <nav className="flex items-center space-x-4">
            <Link to="/products" className="text-gray-700 hover:text-sheger-primary">
              Products
            </Link>
            {isAuthenticated ? (
              <>
                <span>Hello, {user?.username}</span>
                <button onClick={logout} className="text-red-600 hover:text-red-800">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-700 hover:text-sheger-primary">
                  Login
                </Link>
                <Link to="/register" className="bg-sheger-primary text-white px-4 py-2 rounded hover:bg-blue-700">
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;