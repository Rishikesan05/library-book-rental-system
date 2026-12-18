import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  BagIcon,
  BookIcon,
  CatalogIcon,
  LogOutIcon,
  OrdersIcon,
  PlusIcon,
  UserIcon,
} from './Icons';

const getInitial = (name = '') => {
  const first = name.trim().charAt(0);
  return first ? first.toUpperCase() : 'U';
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="nav-brand">
          <span className="brand-mark">
            <BookIcon size={17} />
          </span>
          <span>Library Rental</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <CatalogIcon size={15} />
            Catalog
          </NavLink>
          {user && (
            <NavLink to="/books/new" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <PlusIcon size={15} />
              Add Book
            </NavLink>
          )}
          <NavLink to="/cart" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <BagIcon size={15} />
            Cart
            <span
              key={totalCount}
              className={`cart-pill${totalCount === 0 ? ' cart-pill-empty' : ' cart-pill-pop'}`}
              aria-label={`${totalCount} items in cart`}
            >
              {totalCount}
            </span>
          </NavLink>

          {user && (
            <NavLink to="/orders" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <OrdersIcon size={15} />
              My Orders
            </NavLink>
          )}

          <span className="nav-divider" aria-hidden="true" />

          {user ? (
            <div className="account-controls" ref={accountRef}>
              <button
                type="button"
                className={`account-pill${menuOpen ? ' open' : ''}`}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen((o) => !o)}
              >
                <span className="account-avatar" aria-hidden="true">
                  {getInitial(user.name)}
                </span>
                <span className="account-name">{user.name}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="icon-btn icon-btn-logout"
                aria-label="Logout"
                title="Logout"
              >
                <LogOutIcon size={16} />
              </button>

              {menuOpen && (
                <div className="account-popover" role="dialog" aria-label="Account details">
                  <div className="account-popover-header" style={{ borderBottom: 'none' }}>
                    <span className="account-avatar account-avatar-lg" aria-hidden="true">
                      {getInitial(user.name)}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div className="account-popover-name">{user.name}</div>
                      <div className="account-popover-email">{user.email}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <NavLink to="/login" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                <UserIcon size={15} />
                Login
              </NavLink>
              <Link to="/register" className="btn btn-sm">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
