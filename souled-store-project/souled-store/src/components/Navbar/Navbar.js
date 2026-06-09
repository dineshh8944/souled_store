// src/components/Navbar/Navbar.js
import React, { useState } from "react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import MobileMenu from "./MobileMenu";
import AuthModal from "../Auth/AuthModal";
import "./Navbar.css";

export default function Navbar() {
  const { cartCount, wishlist } = useCart();
  const { isLoggedIn, user, logout } = useAuth();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [accountMenu, setAccountMenu] = useState(false);
  const navigate = useNavigate();

  const handleAccountClick = () => {
    if (isLoggedIn) {
      setAccountMenu((v) => !v);
    } else {
      setAuthOpen(true);
    }
  };

  const handleLogout = async () => {
    setAccountMenu(false);
    await logout();
  };

  return (
    <>
      <header className="navbar">
        {/* Hamburger */}
        <button className="navbar__hamburger" onClick={() => setMobileOpen(true)} aria-label="Menu">
          <span /><span /><span />
        </button>

        {/* Nav links */}
        <nav className="navbar__links">
          <a href="#" className="navbar__link navbar__link--active" onClick={() => navigate("/")}>MEN</a>
          <a href="#" className="navbar__link">WOMEN</a>
          <a href="#" className="navbar__link">SNEAKERS</a>
        </nav>

        {/* Logo center */}
        <div className="navbar__logo" onClick={() => navigate("/")} role="button" tabIndex={0}>
          <div className="navbar__logo-ghost">
            <svg viewBox="0 0 48 52" fill="none" width="42" height="46">
              <ellipse cx="24" cy="20" rx="15" ry="16" fill="none" stroke="#1a1a1a" strokeWidth="2.5"/>
              <circle cx="17" cy="15" r="3.5" fill="#1a1a1a"/>
              <circle cx="31" cy="15" r="3.5" fill="#1a1a1a"/>
              <path d="M17 25 Q24 31 31 25" stroke="#1a1a1a" strokeWidth="2" fill="none"/>
              <path d="M9 36 L24 36 L39 36 L39 52 L30 46 L24 52 L18 46 L9 52 Z" fill="#1a1a1a"/>
              <circle cx="17" cy="15" r="1.5" fill="white"/>
              <circle cx="31" cy="15" r="1.5" fill="white"/>
            </svg>
          </div>
          <div className="navbar__logo-text">
            <span>The Souled</span>
            <span>Store</span>
            <span className="navbar__logo-member">MEMBER</span>
          </div>
        </div>

        {/* Search */}
        <div className="navbar__search">
          <input
            type="text"
            placeholder="What are you looking for?"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button className="navbar__search-mic" aria-label="Voice search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="23"/>
              <line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
          </button>
          <button className="navbar__search-btn" aria-label="Search">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
          </button>
        </div>

        {/* Icons */}
        <div className="navbar__icons">
          {/* Account — opens AuthModal if logged out, dropdown if logged in */}
          <div style={{ position: "relative" }}>
            <button className="navbar__icon-btn" onClick={handleAccountClick} aria-label="Account">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                stroke={isLoggedIn ? "#1a9b8a" : "currentColor"} strokeWidth="1.8">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </button>

            {/* Logged-in dropdown */}
            {isLoggedIn && accountMenu && (
              <div className="navbar__account-menu">
                <div className="navbar__account-name">Hi, {user?.name?.split(" ")[0] || "Member"}</div>
                <button onClick={() => { setAccountMenu(false); navigate("/account"); }}>My Account</button>
                <button onClick={() => { setAccountMenu(false); navigate("/orders"); }}>My Orders</button>
                <button onClick={handleLogout} className="navbar__account-logout">Log Out</button>
              </div>
            )}
          </div>

          <button className="navbar__icon-btn" onClick={() => navigate("/wishlist")} aria-label="Wishlist">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            {wishlist.length > 0 && <span className="navbar__badge">{wishlist.length}</span>}
          </button>

          <button className="navbar__icon-btn navbar__cart-btn" onClick={() => navigate("/cart")} aria-label="Cart">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            {cartCount > 0 && <span className="navbar__badge navbar__badge--red">{cartCount}</span>}
          </button>
        </div>
      </header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />

      {/* Auth Modal — only rendered when open */}
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}

      {/* Close account menu on outside click */}
      {accountMenu && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 998 }}
          onClick={() => setAccountMenu(false)}
        />
      )}
    </>
  );
}
