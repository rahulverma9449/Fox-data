import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

export default function Header() {
  const [navOpen, setNavOpen] = useState(false);
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  const goToContact = () => {
    navigate("/contact");
    setNavOpen(false);
  };

  return (
    <header>
      <div className="nav-inner">
        <div className="brand" onClick={() => navigate("/")}>
          <div className="brand-icon">P</div>
          <div className="brand-text">
            <span>ProFlow Plumbing</span>
            <span>24/7 Emergency Plumber</span>
          </div>
        </div>

        <nav className="nav-links">
          <NavLink to="/" className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/services" className={linkClass}>
            Services
          </NavLink>
          <NavLink to="/pricing" className={linkClass}>
            Pricing
          </NavLink>
          <NavLink to="/reviews" className={linkClass}>
            Reviews
          </NavLink>
          <NavLink to="/about" className={linkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={linkClass}>
            Contact
          </NavLink>
        </nav>

        <div className="nav-cta">
          <span>Call now:</span>
          <strong>+91-98765-43210</strong>
          <button className="btn-primary" onClick={goToContact}>
            <span className="icon">🛠️</span>
            <span>Book a Visit</span>
          </button>
        </div>

        <button
          className="nav-toggle"
          onClick={() => setNavOpen((o) => !o)}
        >
          Menu <span>☰</span>
        </button>
      </div>

      <div className={`nav-links-mobile ${navOpen ? "open" : ""}`}>
        <NavLink
          to="/"
          className={linkClass}
          onClick={() => setNavOpen(false)}
        >
          Home
        </NavLink>
        <NavLink
          to="/services"
          className={linkClass}
          onClick={() => setNavOpen(false)}
        >
          Services
        </NavLink>
        <NavLink
          to="/pricing"
          className={linkClass}
          onClick={() => setNavOpen(false)}
        >
          Pricing
        </NavLink>
        <NavLink
          to="/reviews"
          className={linkClass}
          onClick={() => setNavOpen(false)}
        >
          Reviews
        </NavLink>
        <NavLink
          to="/about"
          className={linkClass}
          onClick={() => setNavOpen(false)}
        >
          About
        </NavLink>
        <NavLink
          to="/contact"
          className={linkClass}
          onClick={() => setNavOpen(false)}
        >
          Contact
        </NavLink>
      </div>
    </header>
  );
}
