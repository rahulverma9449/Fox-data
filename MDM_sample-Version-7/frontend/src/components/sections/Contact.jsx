import React from "react";

export default function Contact() {
  return (
    <section id="contact">
      <div className="section-header">
        <h2>Let’s fix your plumbing problem</h2>
        <p>
          Share the details in the form or reach us directly via call or
          WhatsApp. Our team will respond with options, estimate and next
          steps.
        </p>
      </div>

      <div className="contact-grid">
        <div className="contact-card">
          <h3>Direct contact</h3>
          <p>
            Prefer talking to a real person? Use any of these options to reach
            us. We’re available every day, including weekends and holidays for
            emergency calls.
          </p>

          <div className="contact-details">
            <div>
              📞 Call / WhatsApp: <strong>+91-98765-43210</strong>
            </div>
            <div>
              📧 Email: <strong>support@proflowplumbing.com</strong>
            </div>
            <div>📍 HQ: Bengaluru, Karnataka · India</div>
            <div>🕒 Working hours: 8:00 AM – 9:30 PM (IST)</div>
            <div>🚨 Emergency: 24/7 support (subject to slot availability)</div>
          </div>
        </div>

        <div
          className="contact-card"
          style={{ background: "rgba(15,23,42,0.96)" }}
        >
          <h3>How the process works</h3>
          <ol
            style={{
              fontSize: "12px",
              color: "var(--text-soft)",
              paddingLeft: "16px",
            }}
          >
            <li>Send your details using the booking form above.</li>
            <li>We call/WhatsApp you to understand the exact problem.</li>
            <li>Site visit scheduled as per your preferred date & time.</li>
            <li>Estimate shared & approved before starting work.</li>
            <li>Work completed & area cleaned. Pay online or in cash.</li>
          </ol>
          <p
            style={{
              fontSize: "11px",
              color: "var(--text-soft)",
              marginTop: "10px",
            }}
          >
            Want to partner with us for multiple projects (builders, interior
            designers, facility managers)? Mention “Partnership” in the form
            description and our team will connect with you.
          </p>
        </div>
      </div>
    </section>
  );
}
