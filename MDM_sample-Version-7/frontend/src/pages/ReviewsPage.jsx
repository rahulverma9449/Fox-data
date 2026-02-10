// src/pages/ReviewsPage.jsx
import React from "react";
import Testimonials from "../components/sections/Testimonials";

export default function ReviewsPage() {
  return (
    <>
      <section className="page-hero">
        <h1>What our customers say</h1>
        <p>
          Real reviews from home owners, builders and office managers who trust
          our work.
        </p>
      </section>

      <Testimonials />
    </>
  );
}
