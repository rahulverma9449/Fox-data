import React from "react";
import { Link } from "react-router-dom";
import "../layout/Footer.css";

export default function Footer() {
  return (
    <footer className="pb-footer">
      {/* TOP SECTION */}
      <div className="pb-footer-top">
        <div className="pb-footer-brand">
          <img
            src="/src/assets/logo-light.png"
            alt="Brand Logo"
            className="pb-footer-logo"
          />

          <div className="pb-footer-contact-block">
            <div className="pb-footer-contact-item">
              <span className="pb-icon">📞</span>
              <div>
                <div>+91 94127 27706</div>
                <div>+91 94127 27707</div>
              </div>
            </div>

            <div className="pb-footer-contact-item">
              <span className="pb-icon">✉️</span>
              <div>info@plumberbathware.com</div>
            </div>

            <div className="pb-footer-contact-item">
              <span className="pb-icon">📍</span>
              <div>
                AQUA PLUMBINGS PVT. LTD. <br />
                Gaur Udyog Kendra <br />
                Delhi-Mathura Bypass <br />
                Mathura - 281001 (U.P.), India
              </div>
            </div>
          </div>
        </div>

        {/* SOCIAL */}
        <div className="pb-footer-social">
          <h4>FOLLOW US</h4>
          <div className="pb-social-icons">
            <a href="#"><span>📘</span></a>
            <a href="#"><span>📸</span></a>
            <a href="#"><span>🔗</span></a>
            <a href="#"><span>𝕏</span></a>
            <a href="#"><span>▶️</span></a>
          </div>
        </div>
      </div>

      <hr className="pb-footer-divider" />

      {/* BOTTOM LINKS GRID */}
      <div className="pb-footer-links">
        <div>
          <h5>INFORMATION</h5>
          <Link to="/about">About Us</Link>
          <Link to="/esg">ESG</Link>
          <Link to="/quality">Our Quality</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        <div>
          <h5>CATEGORY</h5>
          <Link to="/sanitaryware">Sanitaryware</Link>
          <Link to="/faucets">Faucets</Link>
          <Link to="/showers">Showers</Link>
          <Link to="/accessories">Accessories</Link>
        </div>

        <div>
          <h5>BRAND HANDBOOKS</h5>
          <Link>Faucet Consumer Handbook</Link>
          <Link>Sanitaryware Handbook</Link>
          <Link>Aquini Consumer Handbook</Link>
          <Link>Elusive By Aquini</Link>
          <Link>Corporate Profile</Link>
        </div>

        <div>
          <h5>CUSTOMER CORNER</h5>
          <Link to="/stores">Store Locator</Link>
          <Link to="/warranty">Lifetime Performance Warranty</Link>
          <Link to="/dealers">Dealership Enquiry</Link>
        </div>

        <div>
          <h5>QUICK LINKS</h5>
          <Link to="/downloads">Downloads</Link>
          <Link to="/privacy">Privacy Policy</Link>
        </div>
      </div>

      {/* COPYRIGHT */}
      <div className="pb-footer-bottom">
        © {new Date().getFullYear()} Plumber Bathware. All Rights Reserved.
      </div>
    </footer>
  );
}
