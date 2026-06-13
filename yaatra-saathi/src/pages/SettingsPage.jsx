import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './SettingsPage.css';

/**
 * SettingsPage Component
 * Handles theme toggle, WhatsApp connectivity, language selection, and privacy settings
 * localStorage keys: 'ys_theme', 'ys_whatsapp_connected', 'ys_language', 'ys_personalization'
 */

// Simple i18n mapping
const translations = {
  en: {
    title: 'Settings',
    theme: 'Theme',
    light: 'Light',
    dark: 'Dark',
    whatsapp: 'WhatsApp Connectivity',
    connect: 'Connect to WhatsApp',
    connected: 'Connected',
    notConnected: 'Not Connected',
    language: 'Language',
    privacy: 'Privacy',
    personalization: 'Personalization',
    personalizationDesc: 'Allow personalized recommendations based on your travel history',
    enabled: 'Enabled',
    disabled: 'Disabled'
  },
  hi: {
    title: 'सेटिंग्स',
    theme: 'थीम',
    light: 'हल्का',
    dark: 'गहरा',
    whatsapp: 'WhatsApp कनेक्टिविटी',
    connect: 'WhatsApp से कनेक्ट करें',
    connected: 'कनेक्टेड',
    notConnected: 'कनेक्ट नहीं',
    language: 'भाषा',
    privacy: 'गोपनीयता',
    personalization: 'वैयक्तिकरण',
    personalizationDesc: 'अपने यात्रा इतिहास के आधार पर व्यक्तिगत सुझावों की अनुमति दें',
    enabled: 'सक्षम',
    disabled: 'अक्षम'
  }
};

const SettingsPage = () => {
  const { user, updateUser, refreshUser } = useAuth();
  const [theme, setTheme] = useState('light');
  const [whatsappStatus, setWhatsappStatus] = useState('not_connected');
  const [language, setLanguage] = useState(user?.preferences?.language || 'en');
  const [personalization, setPersonalization] = useState(true);
  const [showWhatsappModal, setShowWhatsappModal] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');

  const t = translations[language] || translations.en;

  useEffect(() => {
    // Load settings from user preferences or localStorage
    const savedTheme = localStorage.getItem('ys_theme') || 'light';
    const savedWhatsapp = localStorage.getItem('ys_whatsapp_connected') || 'not_connected';
    const savedLanguage = user?.preferences?.language || localStorage.getItem('ys_language') || 'en';
    const savedPersonalization = localStorage.getItem('ys_personalization') !== 'false';

    setTheme(savedTheme);
    setWhatsappStatus(savedWhatsapp);
    setLanguage(savedLanguage);
    setPersonalization(savedPersonalization);
    if (user?.phone) {
      setPhoneNumber(user.phone);
    }

    // Apply theme
    applyTheme(savedTheme);
  }, [user]);

  const applyTheme = (newTheme) => {
    const root = document.documentElement;
    if (newTheme === 'dark') {
      root.style.setProperty('--background', '#0f172a');
      root.style.setProperty('--background-light', '#1e293b');
      root.style.setProperty('--text', '#f1f5f9');
      root.style.setProperty('--text-light', '#cbd5e1');
      root.style.setProperty('--border', '#334155');
    } else {
      root.style.setProperty('--background', '#f8fafc');
      root.style.setProperty('--background-light', '#ffffff');
      root.style.setProperty('--text', '#1e293b');
      root.style.setProperty('--text-light', '#64748b');
      root.style.setProperty('--border', '#e2e8f0');
    }
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('ys_theme', newTheme);
    applyTheme(newTheme);
  };

  const handleLanguageChange = async (newLanguage) => {
    setLanguage(newLanguage);
    localStorage.setItem('ys_language', newLanguage);
    
    // Update in backend if user is logged in
    if (user?._id || user?.id) {
      try {
        const userId = user._id || user.id;
        await updateUser(userId, {
          preferences: {
            ...user.preferences,
            language: newLanguage,
          }
        });
        await refreshUser();
      } catch (error) {
        console.error('Error updating language:', error);
      }
    }
  };

  const handlePersonalizationChange = (enabled) => {
    setPersonalization(enabled);
    localStorage.setItem('ys_personalization', enabled.toString());
  };

  const handleWhatsappConnect = () => {
    setShowWhatsappModal(true);
  };

  const handleWhatsappConfirm = () => {
    if (phoneNumber.trim()) {
      setWhatsappStatus('connected');
      localStorage.setItem('ys_whatsapp_connected', 'connected');
      localStorage.setItem('ys_whatsapp_phone', phoneNumber);
      setShowWhatsappModal(false);
      setPhoneNumber('');
      alert('WhatsApp connected successfully!');
    } else {
      alert('Please enter a valid phone number');
    }
  };

  const handleWhatsappDisconnect = () => {
    setWhatsappStatus('not_connected');
    localStorage.setItem('ys_whatsapp_connected', 'not_connected');
    localStorage.removeItem('ys_whatsapp_phone');
    alert('WhatsApp disconnected');
  };

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h1>{t.title}</h1>
        <p>Manage your preferences and account settings</p>
      </div>

      {/* Theme Section */}
      <section className="settings-section">
        <div className="settings-section-header">
          <h2>{t.theme}</h2>
          <p>Choose your preferred color theme</p>
        </div>
        <div className="theme-options">
          <button
            className={`theme-option ${theme === 'light' ? 'active' : ''}`}
            onClick={() => handleThemeChange('light')}
            aria-label="Light theme"
          >
            <div className="theme-preview light-preview"></div>
            <span>{t.light}</span>
          </button>
          <button
            className={`theme-option ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => handleThemeChange('dark')}
            aria-label="Dark theme"
          >
            <div className="theme-preview dark-preview"></div>
            <span>{t.dark}</span>
          </button>
        </div>
      </section>

      {/* WhatsApp Section */}
      <section className="settings-section">
        <div className="settings-section-header">
          <h2>{t.whatsapp}</h2>
          <p>Connect your WhatsApp to receive trip updates and alerts</p>
        </div>
        <div className="whatsapp-status">
          <div className={`status-indicator ${whatsappStatus === 'connected' ? 'connected' : ''}`}>
            <span className="status-dot"></span>
            <span>{whatsappStatus === 'connected' ? t.connected : t.notConnected}</span>
          </div>
          {whatsappStatus === 'connected' ? (
            <button 
              className="disconnect-btn"
              onClick={handleWhatsappDisconnect}
            >
              Disconnect
            </button>
          ) : (
            <button 
              className="connect-btn"
              onClick={handleWhatsappConnect}
            >
              {t.connect}
            </button>
          )}
        </div>
      </section>

      {/* Language Section */}
      <section className="settings-section">
        <div className="settings-section-header">
          <h2>{t.language}</h2>
          <p>Select your preferred language</p>
        </div>
        <select
          className="language-select"
          value={language}
          onChange={(e) => handleLanguageChange(e.target.value)}
        >
          <option value="en">English</option>
          <option value="hi">हिंदी (Hindi)</option>
        </select>
      </section>

      {/* Privacy Section */}
      <section className="settings-section">
        <div className="settings-section-header">
          <h2>{t.privacy}</h2>
          <p>{t.personalizationDesc}</p>
        </div>
        <div className="toggle-switch-container">
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={personalization}
              onChange={(e) => handlePersonalizationChange(e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
          <span className="toggle-label">
            {personalization ? t.enabled : t.disabled}
          </span>
        </div>
        {!personalization && (
          <div className="privacy-notice">
            <p>⚠️ Personalization is disabled. You will receive generic recommendations.</p>
          </div>
        )}
      </section>

      {/* WhatsApp Modal */}
      {showWhatsappModal && (
        <div className="modal-overlay" onClick={() => setShowWhatsappModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Connect to WhatsApp</h3>
              <button 
                className="modal-close"
                onClick={() => setShowWhatsappModal(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <p>To connect WhatsApp, please provide your phone number. We will send you trip updates and alerts.</p>
              <div className="phone-input-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="phone-input"
                />
              </div>
              <div className="modal-actions">
                <button 
                  className="modal-cancel-btn"
                  onClick={() => setShowWhatsappModal(false)}
                >
                  Cancel
                </button>
                <button 
                  className="modal-confirm-btn"
                  onClick={handleWhatsappConfirm}
                >
                  Connect
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;

