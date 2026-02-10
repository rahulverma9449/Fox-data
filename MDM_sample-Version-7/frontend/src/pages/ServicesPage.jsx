// src/pages/ServicesPage.jsx
import React from "react";
import Services from "../components/sections/Services";
import Areas from "../components/sections/Areas";

export default function ServicesPage() {
  return (
    <>
      <section className="page-hero">
        <h1>Plumbing & Electrical Services</h1>
        <p>
          End-to-end plumbing work plus electrical support for homes, offices
          and new construction projects across India.
        </p>
      </section>

      <Services />

      {/* You can later add a dedicated electrician section here */}
      <Areas />
    </>
  );
}
