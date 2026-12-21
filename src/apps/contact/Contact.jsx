import React, { useState, useEffect } from 'react';
import { portfolioData } from '../../data/portfolioData';
import { useStore, notify } from '../../store';
import { Win98Icon } from '../../components/os/Win98Icon';
import { SHORTCUT_SCOPES } from '../../system/keyboard/shortcutScopes';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { validateContactForm, submitContactMessage } from './contactService';
import './contact.css';

export const Contact = () => {
  const { profile } = portfolioData;
  const focusedWindow = useStore((s) => s.focusedWindow);
  const closeWindow = useStore((s) => s.closeWindow);
  const [form, setForm] = useState(() => {
    try {
      const saved = localStorage.getItem('portfolio_contact_draft_v1');
      return saved ? JSON.parse(saved) : { name: '', email: '', subject: '', message: '' };
    } catch {
      return { name: '', email: '', subject: '', message: '' };
    }
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // { type: 'info' | 'error', text: string }

  const handleCopy = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      notify({
        type: 'success',
        title: 'Address Book',
        message: `${label} copied to clipboard.`,
      });
    } catch (err) {
      console.warn('Clipboard copy failed:', err);
      notify({
        type: 'warning',
        title: 'Address Book',
        message: `Could not copy ${label} automatically.`,
      });
    }
  };

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setForm((prev) => {
      const next = { ...prev, [field]: val };
      try { localStorage.setItem('portfolio_contact_draft_v1', JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    const validationErrors = validateContactForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus({ type: 'error', text: 'Please fix the highlighted fields before sending.' });
      notify({
        type: 'warning',
        title: 'Contact.exe',
        message: 'Please fill in all required contact fields.',
      });
      return;
    }

    const res = await submitContactMessage(form);
    setStatus({ type: 'info', text: res.message });
    notify({
      type: 'info',
      title: 'Contact.exe',
      message: 'Opened your default email client with the draft.',
    });
  };

  useEffect(() => {
    const onMenuCmd = (e) => {
      if (e.detail?.appId !== 'contact') return;
      if (e.detail.cmd === 'contact:clear') {
        setForm({ name: '', email: '', subject: '', message: '' });
        setErrors({});
        setStatus(null);
      } else if (e.detail.cmd === 'contact:copyEmail') {
        handleCopy('Email', profile.email);
      }
    };
    window.addEventListener('portfolio_app_menu_cmd', onMenuCmd);
    return () => window.removeEventListener('portfolio_app_menu_cmd', onMenuCmd);
  }, [profile.email]);

  useKeyboardShortcuts(
    [
      {
        combo: 'Ctrl+Enter',
        scope: SHORTCUT_SCOPES.CONTACT,
        allowInEditable: true,
        when: () => focusedWindow === 'contact',
        handler: () => handleSubmit(),
        label: 'Send Contact Message',
      },
      {
        combo: 'Escape',
        scope: SHORTCUT_SCOPES.CONTACT,
        allowInEditable: true,
        when: () => focusedWindow === 'contact',
        handler: () => closeWindow('contact'),
      },
    ],
    [focusedWindow, form]
  );

  return (
    <div className="win98-contact">
      {/* Left: Contact Information */}
      <div className="win98-contact-sidebar win-border-inset">
        <div className="win98-contact-header">
          <Win98Icon name="contact" size={28} alt="Address Book" />
          <div>
            <div className="win98-contact-name">{profile.name}</div>
            <div className="win98-contact-role">{profile.role}</div>
          </div>
        </div>

        <div className="win98-contact-details">
          <div className="win98-contact-row">
            <span className="win98-contact-label">Email:</span>
            <div className="win98-contact-val-row">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <button type="button" className="win-border-outset win98-copy-btn" onClick={() => handleCopy('Email', profile.email)}>
                Copy
              </button>
            </div>
          </div>

          <div className="win98-contact-row">
            <span className="win98-contact-label">Phone:</span>
            <div className="win98-contact-val-row">
              <span>{profile.phone}</span>
              <button type="button" className="win-border-outset win98-copy-btn" onClick={() => handleCopy('Phone', profile.phone)}>
                Copy
              </button>
            </div>
          </div>

          <div className="win98-contact-row">
            <span className="win98-contact-label">LinkedIn:</span>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              Open LinkedIn Profile
            </a>
          </div>

          <div className="win98-contact-row">
            <span className="win98-contact-label">GitHub:</span>
            <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
              github.com/{profile.githubUsername}
            </a>
          </div>

          <div className="win98-contact-row">
            <span className="win98-contact-label">Portfolio:</span>
            <a href={profile.portfolio} target="_blank" rel="noopener noreferrer">
              Visit Live Site
            </a>
          </div>
        </div>
      </div>

      {/* Right: Message Form */}
      <form className="win98-contact-form win-border-inset" onSubmit={handleSubmit} noValidate>
        <div className="win98-contact-form-title">Send Message (mailto:)</div>

        <div className="win98-field">
          <label htmlFor="contact-name">Name *</label>
          <input
            id="contact-name"
            type="text"
            value={form.name}
            onChange={handleChange('name')}
            className="win-border-inset"
            placeholder="Your name"
          />
          {errors.name && <span className="win98-field-error">{errors.name}</span>}
        </div>

        <div className="win98-field">
          <label htmlFor="contact-email">Email *</label>
          <input
            id="contact-email"
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            className="win-border-inset"
            placeholder="you@example.com"
          />
          {errors.email && <span className="win98-field-error">{errors.email}</span>}
        </div>

        <div className="win98-field">
          <label htmlFor="contact-subject">Subject *</label>
          <input
            id="contact-subject"
            type="text"
            value={form.subject}
            onChange={handleChange('subject')}
            className="win-border-inset"
            placeholder="Project inquiry"
          />
          {errors.subject && <span className="win98-field-error">{errors.subject}</span>}
        </div>

        <div className="win98-field win98-field-grow">
          <label htmlFor="contact-message">Message *</label>
          <textarea
            id="contact-message"
            value={form.message}
            onChange={handleChange('message')}
            className="win-border-inset"
            placeholder="Write your message..."
          />
          {errors.message && <span className="win98-field-error">{errors.message}</span>}
        </div>

        {status && (
          <div className={`win98-contact-status ${status.type}`}>
            {status.text}
          </div>
        )}

        <div className="win98-contact-actions">
          <button type="submit" className="win-border-outset win98-send-btn">
            Send Message
          </button>
        </div>
      </form>
    </div>
  );
};
