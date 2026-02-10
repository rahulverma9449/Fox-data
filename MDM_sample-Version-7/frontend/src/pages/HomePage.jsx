// src/pages/HomePage.jsx
import React from "react";
import BookingForm from "../components/booking/BookingForm";

export default function HomePage() {
  return (
    <div className="pb-home">
      {/* HERO BANNER */}
      <section className="pb-hero">
        <div className="pb-hero-bg" />
        <div className="pb-hero-content">
          <div className="pb-hero-left">
            <div className="pb-hero-badge">LUXURY BATHWARE • MODERN DESIGN</div>
            <h1 className="pb-hero-title">
              Luxury bathware
              <span> crafted for every bathroom.</span>
            </h1>
            <p className="pb-hero-subtitle">
              Premium sanitaryware, faucets, showers and accessories designed to
              bring hotel-style luxury into Indian homes, hotels and commercial
              spaces.
            </p>

            <div className="pb-hero-cta-row">
              <button className="pb-btn-primary">
                View Product Catalogue
              </button>
              <button className="pb-btn-outline">
                Find a Dealer / Store
              </button>
            </div>

            <div className="pb-hero-stats">
              <div>
                <strong>30+ years</strong>
                <span>of bathware expertise</span>
              </div>
              <div>
                <strong>Pan-India</strong>
                <span>dealer & service network</span>
              </div>
              <div>
                <strong>Lifetime</strong>
                <span>warranty on performance*</span>
              </div>
            </div>
          </div>

          <div className="pb-hero-right">
            <div className="pb-hero-tag">ENQUIRE NOW</div>
            <p className="pb-hero-form-text">
              Share your details and our sales team will connect with you for
              catalogue, pricing or dealership enquiries.
            </p>
            {/* Reuse your existing booking form as “enquiry” form */}
            <BookingForm />
          </div>
        </div>
      </section>

      {/* PRODUCT CATEGORIES */}
      <section className="pb-section pb-products">
        <div className="pb-section-header">
          <h2>Products</h2>
          <p>
            A complete range of sanitaryware, faucets, showers and bath
            accessories to build a coordinated bathroom from a single brand.
          </p>
        </div>

        <div className="pb-products-grid">
          <article className="pb-product-card">
            <div className="pb-product-img pb-product-img-1" />
            <h3>Sanitaryware</h3>
            <p>
              Smart water closets, minimalist wash basins and coordinated
              designs that transform everyday bathrooms.
            </p>
            <button className="pb-link-btn">Explore sanitaryware →</button>
          </article>

          <article className="pb-product-card">
            <div className="pb-product-img pb-product-img-2" />
            <h3>Faucets</h3>
            <p>
              Single lever, quarter turn and designer ranges with smooth
              operation and water-saving performance.
            </p>
            <button className="pb-link-btn">Explore faucets →</button>
          </article>

          <article className="pb-product-card">
            <div className="pb-product-img pb-product-img-3" />
            <h3>Showers</h3>
            <p>
              Overhead, hand and wellness showers that blend air and water for a
              spa-like bathing experience.
            </p>
            <button className="pb-link-btn">Explore showers →</button>
          </article>

          <article className="pb-product-card">
            <div className="pb-product-img pb-product-img-4" />
            <h3>Accessories</h3>
            <p>
              Towel bars, paper holders, shelves and flush solutions that
              complete your bathroom in one language.
            </p>
            <button className="pb-link-btn">Explore accessories →</button>
          </article>
        </div>
      </section>

      {/* ABOUT BRAND */}
      <section className="pb-section pb-about">
        <div className="pb-about-text">
          <h2>About our brand</h2>
          <p>
            We celebrate the beauty of water and its place in everyday life.
            Each product is engineered to combine design, durability and ease of
            maintenance—backed by strict quality checks and genuine spare
            support.
          </p>
          <p>
            From compact city apartments to luxury hotels and premium villas,
            our bathware collections are created for modern Indian spaces with a
            global design language.
          </p>
          <button className="pb-btn-outline-light">Read our story</button>
        </div>
        <div className="pb-about-highlight">
          <div className="pb-about-stat">
            <strong>1989</strong>
            <span>heritage of craftsmanship</span>
          </div>
          <div className="pb-about-stat">
            <strong>ISO</strong>
            <span>quality certified facilities</span>
          </div>
          <div className="pb-about-stat">
            <strong>Trusted</strong>
            <span>by architects & builders</span>
          </div>
        </div>
      </section>

      {/* MEDIA STRIP */}
      <section className="pb-section pb-media">
        <div className="pb-section-header">
          <h2>Media & inspirations</h2>
          <p>
            Browse our latest campaigns, catalogues and bathroom inspiration
            ideas featured across digital and print media.
          </p>
        </div>

        <div className="pb-media-row">
          <div className="pb-media-card" />
          <div className="pb-media-card" />
          <div className="pb-media-card" />
          <div className="pb-media-card" />
        </div>

        <div className="pb-media-cta">
          <button className="pb-link-btn">View all media →</button>
        </div>
      </section>

      {/* WARRANTY STRIP */}
      <section className="pb-warranty-strip">
        <div className="pb-warranty-inner">
          <div className="pb-warranty-main">
            <span className="pb-warranty-label">Lifetime performance warranty</span>
            <h3>Bathware engineered to perform, year after year.</h3>
          </div>
          <p>
            Select product ranges are covered under lifetime performance
            warranty on internal mechanisms when used as per guidelines.
          </p>
        </div>
      </section>
    </div>
  );
}
