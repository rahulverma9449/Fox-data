// src/pages/AboutPage.jsx
import React from "react";

export default function AboutPage() {
  return (
    <section className="about-page">
      <div className="page-hero">
        <h1>About ProFlow Plumbing</h1>
        <p>
          We are a India-first plumbing & maintenance company focused on clean
          work, honest communication and long-term relationships.
        </p>
      </div>

      <div className="about-grid">
        <div className="about-card">
          <h3>Our story</h3>
          <p>
            Started by experienced technicians, we’ve handled thousands of
            service calls, hundreds of bathroom remodels and multiple new
            building projects in metros and tier-2 cities.
          </p>
        </div>
        <div className="about-card">
          <h3>Why customers stay with us</h3>
          <ul>
            <li>Clear communication on problem and solution</li>
            <li>Digital estimates, photos and GST invoices</li>
            <li>Respect for your home and time</li>
          </ul>
        </div>
        <div className="about-card">
          <h3>Who we work with</h3>
          <ul>
            <li>Home owners & tenants</li>
            <li>Builders & interior designers</li>
            <li>Offices, cafes and co-working spaces</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
