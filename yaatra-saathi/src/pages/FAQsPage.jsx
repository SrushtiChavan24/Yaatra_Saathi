import React, { useState } from 'react';
import './FAQsPage.css';

/**
 * FAQsPage Component
 * Displays frequently asked questions in categorized sections with accordion functionality
 */

// FAQ Data
const faqCategories = [
  {
    id: 'top',
    title: 'Top Questions',
    icon: '⭐',
    faqs: [
      {
        question: 'How do I plan a trip with AI assistance?',
        answer: 'You can use our AI assistant by clicking on "Trip Planner" in the navigation menu or using the Quick Trip Planner on the homepage. Simply enter your destination, budget, and duration, and our AI will generate a personalized itinerary for you.'
      },
      {
        question: 'Is Yaatra Saathi free to use?',
        answer: 'Yes! Yaatra Saathi is completely free to use. Our AI trip planning, recommendations, and basic features are available at no cost. Some premium features may be available in the future.'
      },
      {
        question: 'How accurate are the AI-generated itineraries?',
        answer: 'Our AI uses advanced algorithms and real-time data to create accurate and personalized itineraries. However, we recommend reviewing and customizing the suggestions based on your preferences and verifying current information like opening hours and prices.'
      },
      {
        question: 'Can I save my planned trips?',
        answer: 'Yes! You can save all your planned trips, and they will appear in your Trip Planner page. You can also confirm trips to track your upcoming travels and view your complete travel history.'
      }
    ]
  },
  {
    id: 'account',
    title: 'Account & Profile',
    icon: '👤',
    faqs: [
      {
        question: 'How do I create an account?',
        answer: 'Click on "Login" in the navigation bar, then select "Register" to create a new account. You can sign up using your email address or phone number.'
      },
      {
        question: 'Can I change my profile information?',
        answer: 'Yes, you can update your profile information anytime by visiting the "My Profile" page. You can change your name, email, travel preferences, and other details.'
      },
      {
        question: 'How do I reset my password?',
        answer: 'On the login page, click "Forgot Password" and enter your registered email address. You will receive instructions to reset your password via email.'
      }
    ]
  },
  {
    id: 'booking',
    title: 'Booking & Trips',
    icon: '✈️',
    faqs: [
      {
        question: 'How do I book flights through Yaatra Saathi?',
        answer: 'Currently, Yaatra Saathi helps you plan your trips and provides recommendations. For actual bookings, you can use the links provided or book through our partner services. Flight booking integration is coming soon!'
      },
      {
        question: 'Can I modify a confirmed trip?',
        answer: 'Yes, you can modify your confirmed trips by visiting the Trip Planner page. Click on the trip you want to modify and use the "Re-plan" option to create a new itinerary with updated details.'
      },
      {
        question: 'What happens if I need to cancel a trip?',
        answer: 'You can cancel or delete trips from your Trip Planner page. For bookings made through third-party services, cancellation policies will depend on the service provider.'
      }
    ]
  },
  {
    id: 'ecotokens',
    title: 'EcoTokens',
    icon: '🌱',
    faqs: [
      {
        question: 'What are EcoTokens?',
        answer: 'EcoTokens are rewards you earn for choosing eco-friendly travel options. You can earn tokens by selecting green routes, using public transport, and making sustainable travel choices.'
      },
      {
        question: 'How do I earn EcoTokens?',
        answer: 'You earn EcoTokens automatically when you plan trips using eco-friendly options, choose public transportation, or select accommodations with green certifications. The tokens are credited to your account after trip completion.'
      },
      {
        question: 'What can I do with EcoTokens?',
        answer: 'EcoTokens can be redeemed for discounts on future trips, eco-friendly travel products, or donated to environmental causes. Visit the EcoTokens page to see available redemption options.'
      }
    ]
  },
  {
    id: 'whatsapp',
    title: 'WhatsApp Integration',
    icon: '💬',
    faqs: [
      {
        question: 'How do I connect my WhatsApp?',
        answer: 'Go to Settings and find the "WhatsApp Connectivity" section. Click "Connect to WhatsApp" and provide your phone number. You will receive a verification code to complete the connection.'
      },
      {
        question: 'What notifications will I receive on WhatsApp?',
        answer: 'You will receive trip reminders, itinerary updates, weather alerts, and important travel information directly on WhatsApp. You can customize notification preferences in Settings.'
      },
      {
        question: 'Is my phone number secure?',
        answer: 'Yes, we take your privacy seriously. Your phone number is encrypted and only used for sending travel-related notifications. We never share your information with third parties.'
      }
    ]
  }
];

// Accordion Component
const FAQAccordion = ({ faqs }) => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="faq-accordion">
      {faqs.map((faq, index) => (
        <div key={index} className={`faq-item ${openIndex === index ? 'open' : ''}`}>
          <button 
            className="faq-question" 
            onClick={() => toggleFAQ(index)}
            aria-expanded={openIndex === index}
            aria-controls={`faq-answer-${index}`}
          >
            <span>{faq.question}</span>
            <span className="faq-icon">{openIndex === index ? '−' : '+'}</span>
          </button>
          <div 
            id={`faq-answer-${index}`}
            className="faq-answer"
            role="region"
            aria-labelledby={`faq-question-${index}`}
          >
            <p>{faq.answer}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

const FAQsPage = () => {
  return (
    <div className="faqs-container">
      <div className="faqs-header">
        <h1>Frequently Asked Questions</h1>
        <p>Find answers to common questions about Yaatra Saathi</p>
      </div>

      {faqCategories.map(category => (
        <section key={category.id} className="faq-category">
          <div className="faq-category-header">
            <span className="category-icon">{category.icon}</span>
            <h2>{category.title}</h2>
          </div>
          <FAQAccordion faqs={category.faqs} />
        </section>
      ))}

      {/* Contact Support CTA */}
      <div className="faqs-cta">
        <h3>Still have questions?</h3>
        <p>Can't find what you're looking for? Our support team is here to help!</p>
        <a href="/contact" className="contact-support-link">
          Contact Support
        </a>
      </div>
    </div>
  );
};

export default FAQsPage;

