import React, { useState } from 'react';
import './ContactPage.css';

/**
 * ContactPage Component
 * Displays contact information and contact form
 */
const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    // Mock form submission
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitStatus('success');
      setFormData({ name: '', email: '', message: '' });
      
      // Hide success message after 5 seconds
      setTimeout(() => {
        setSubmitStatus(null);
      }, 5000);
    }, 1000);
  };

  return (
    <div className="contact-container">
      <div className="contact-header">
        <h1>Contact & Support</h1>
        <p>Get in touch with us - we're here to help!</p>
      </div>

      <div className="contact-content">
        {/* Contact Information */}
        <section className="contact-info-section">
          <h2>Contact Information</h2>
          <div className="contact-info-grid">
            <div className="contact-info-card">
              <div className="info-icon">📞</div>
              <h3>Phone</h3>
              <p>Call us for immediate assistance</p>
              <a href="tel:+919876543210" className="contact-link">
                +91 98765 43210
              </a>
              <a href="tel:+919876543211" className="contact-link">
                +91 98765 43211
              </a>
            </div>

            <div className="contact-info-card">
              <div className="info-icon">📧</div>
              <h3>Email</h3>
              <p>Send us an email anytime</p>
              <a href="mailto:support@yaatrasaathi.com" className="contact-link">
                support@yaatrasaathi.com
              </a>
              <a href="mailto:info@yaatrasaathi.com" className="contact-link">
                info@yaatrasaathi.com
              </a>
            </div>

            <div className="contact-info-card">
              <div className="info-icon">📍</div>
              <h3>Office Address</h3>
              <p>Visit us at our office</p>
              <address className="contact-address">
                123 Travel Street<br />
                Near City Center<br />
                Pune, Maharashtra 411001<br />
                India
              </address>
            </div>
          </div>
        </section>

        {/* Support Hours */}
        <section className="support-hours-section">
          <h2>Support Hours</h2>
          <div className="support-hours-card">
            <div className="hours-item">
              <span className="hours-day">Monday - Friday</span>
              <span className="hours-time">9:00 AM - 6:00 PM IST</span>
            </div>
            <div className="hours-item">
              <span className="hours-day">Saturday</span>
              <span className="hours-time">10:00 AM - 4:00 PM IST</span>
            </div>
            <div className="hours-item">
              <span className="hours-day">Sunday</span>
              <span className="hours-time">Closed</span>
            </div>
            <div className="response-time">
              <p><strong>Expected Response Time:</strong> Within 24 hours for emails, immediate for phone calls during support hours.</p>
            </div>
          </div>
        </section>

        {/* Contact Form */}
        <section className="contact-form-section">
          <h2>Send us a Message</h2>
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Your full name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="your.email@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Message *</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows="6"
                placeholder="Tell us how we can help you..."
              ></textarea>
            </div>

            {submitStatus === 'success' && (
              <div className="form-success">
                ✅ Thank you! Your message has been sent successfully. We'll get back to you soon.
              </div>
            )}

            <button 
              type="submit" 
              className="submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default ContactPage;

