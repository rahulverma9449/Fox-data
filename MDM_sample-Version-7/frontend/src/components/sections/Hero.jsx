// src/components/sections/Hero.jsx
import React from "react";
import { scrollToSection } from "../../utils/scrollToSection";
import BookingForm from "../booking/BookingForm";

export default function Hero() {
  return (
    <section id="hero" className="hero-grid">
      <section className="hero-left">
        <div className="hero-highlight"></div>
        <div className="hero-badge">
          <span className="icon">⭐</span>
          <span>Trusted · Fast · Professional</span>
        </div>
        <h1 className="hero-title">
          Plumbing for homes, offices & new buildings{" "}
          <span className="accent">— done once, done right.</span>
        </h1>
        <p className="hero-subtitle">
          From minor leaks to complete plumbing setup for new construction, our
          licensed plumbers deliver clean, safe and reliable work across India
          and international projects.
        </p>

        <div className="hero-cta-row">
          <button
            className="btn-primary"
            onClick={() => scrollToSection("contact")}
          >
            <span className="icon">📅</span>
            <span>Request Free Site Visit</span>
          </button>
          <button
            className="btn-outline"
            onClick={() => scrollToSection("services")}
          >
            <span className="icon">🔧</span>
            <span>View all services</span>
          </button>
        </div>

        <div className="hero-mini-stats">
          <div className="hero-mini-stats-item">
            <strong>30–60 min*</strong>
            <span>Average emergency response</span>
          </div>
          <div className="hero-mini-stats-item">
            <strong>10+ yrs</strong>
            <span>Experience in plumbing projects</span>
          </div>
          <div className="hero-mini-stats-item">
            <strong>All India + Intl.</strong>
            <span>Residential · Commercial · Builders</span>
          </div>
        </div>
      </section>

      <aside className="hero-right">
        <div className="hero-right-header">
          <div>
            <h2>Book a plumber in 60 seconds</h2>
            <span>Share details — we’ll confirm over phone/WhatsApp.</span>
          </div>
          <div className="tag-soft">No advance payment</div>
        </div>

        <div className="call-banner">
          <div>
            <strong>Need urgent help?</strong>
            <br />
            <span className="small">Call or WhatsApp for 24/7 support</span>
          </div>
          <div className="call-number">
            <span className="icon">📞</span> +91-98765-43210
          </div>
        </div>

        <BookingForm />
      </aside>
    </section>
  );
}
