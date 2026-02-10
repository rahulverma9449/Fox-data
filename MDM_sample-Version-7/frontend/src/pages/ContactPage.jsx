// src/pages/ContactPage.jsx
import React from "react";
import BookingForm from "../components/booking/BookingForm";
import Contact from "../components/sections/Contact";

export default function ContactPage() {
  return (
    <section className="contact-page">
      <div className="page-hero">
        <h1>Book a visit or request a quote</h1>
        <p>
          Fill the form and our team will reach out over call or WhatsApp within
          10–15 minutes during working hours.
        </p>
      </div>

      <div className="contact-page-grid">
        <div className="contact-page-form-card">
          <h3>Booking form</h3>
          <BookingForm />
        </div>

        <Contact />
      </div>
    </section>
  );
}
