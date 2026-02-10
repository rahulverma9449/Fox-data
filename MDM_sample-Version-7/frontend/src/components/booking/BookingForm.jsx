import React, { useState } from "react";

export default function BookingForm() {
  const [formValues, setFormValues] = useState({
    name: "",
    phone: "",
    location: "",
    serviceType: "",
    date: "",
    time: "",
    details: "",
  });

  const [errors, setErrors] = useState({});
  const [formStatus, setFormStatus] = useState({
    text: "We usually reply within 10–15 minutes.",
    type: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validatePhone = (phone) => {
    const cleaned = phone.replace(/\D/g, "");
    return cleaned.length >= 7;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormStatus({ text: "Checking details…", type: "" });

    const newErrors = {};
    const { name, phone, location, serviceType } = formValues;

    if (!name.trim()) newErrors.name = "Please enter your name.";
    if (!phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (!validatePhone(phone)) {
      newErrors.phone = "Please enter a valid phone/WhatsApp number.";
    }
    if (!location.trim())
      newErrors.location = "Please mention your city / area.";
    if (!serviceType) newErrors.serviceType = "Please select the service type.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setFormStatus({
        text: "Please correct the highlighted fields and try again.",
        type: "error",
      });
      return;
    }

    // 👉 Hook for backend integration
    console.log("Booking request:", formValues);

    setFormStatus({
      text: "Request submitted successfully! We’ll contact you shortly to confirm the booking.",
      type: "success",
    });

    setFormValues({
      name: "",
      phone: "",
      location: "",
      serviceType: "",
      date: "",
      time: "",
      details: "",
    });
    setErrors({});
  };

  return (
    <form id="bookingForm" onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <div className="field">
          <label>
            Full name <span className="req">*</span>
          </label>
          <input
            type="text"
            name="name"
            placeholder="Your name"
            value={formValues.name}
            onChange={handleInputChange}
          />
          {errors.name && <div className="field-error">{errors.name}</div>}
        </div>

        <div className="field">
          <label>
            Phone number <span className="req">*</span>
          </label>
          <input
            type="tel"
            name="phone"
            placeholder="WhatsApp / Mobile"
            value={formValues.phone}
            onChange={handleInputChange}
          />
          {errors.phone && <div className="field-error">{errors.phone}</div>}
        </div>
      </div>

      <div className="form-row">
        <div className="field">
          <label>
            Location / City <span className="req">*</span>
          </label>
          <input
            type="text"
            name="location"
            placeholder="e.g., Bengaluru, Karnataka"
            value={formValues.location}
            onChange={handleInputChange}
          />
          {errors.location && (
            <div className="field-error">{errors.location}</div>
          )}
        </div>

        <div className="field">
          <label>
            Service type <span className="req">*</span>
          </label>
          <select
            name="serviceType"
            value={formValues.serviceType}
            onChange={handleInputChange}
          >
            <option value="">Select service</option>
            <option>Leak / Pipe repair</option>
            <option>Bathroom installation</option>
            <option>Kitchen plumbing</option>
            <option>Water tank / Motor</option>
            <option>Water heater / Geyser</option>
            <option>New building plumbing</option>
            <option>Other</option>
          </select>
          {errors.serviceType && (
            <div className="field-error">{errors.serviceType}</div>
          )}
        </div>
      </div>

      <div className="form-row">
        <div className="field">
          <label>Preferred date</label>
          <input
            type="date"
            name="date"
            value={formValues.date}
            onChange={handleInputChange}
          />
        </div>
        <div className="field">
          <label>Preferred time</label>
          <input
            type="time"
            name="time"
            value={formValues.time}
            onChange={handleInputChange}
          />
        </div>
      </div>

      <div className="field">
        <label>Problem details</label>
        <textarea
          name="details"
          placeholder="Example: Bathroom leakage from ceiling, 2 bathrooms affected, flat on 3rd floor…"
          value={formValues.details}
          onChange={handleInputChange}
        />
      </div>

      <div className="form-footer">
        <button type="submit" className="btn-primary">
          <span className="icon">📨</span>
          <span>Submit request</span>
        </button>
        <div
          id="form-status"
          className={
            formStatus.type === "success"
              ? "success"
              : formStatus.type === "error"
              ? "error"
              : ""
          }
        >
          {formStatus.text}
        </div>
      </div>
    </form>
  );
}
