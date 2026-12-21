import { portfolioData } from '../../data/portfolioData.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateContactForm = (values) => {
  const errors = {};
  if (!values.name || !values.name.trim()) {
    errors.name = 'Name is required.';
  }
  if (!values.email || !values.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.subject || !values.subject.trim()) {
    errors.subject = 'Subject is required.';
  }
  if (!values.message || !values.message.trim()) {
    errors.message = 'Message cannot be empty.';
  }
  return errors;
};

/**
 * Modular submission service.
 * Phase 2 uses an encoded mailto: fallback and honestly reports that
 * the user's email client was invoked (no server-side delivery claimed).
 */
export const submitContactMessage = async (values) => {
  const targetEmail = portfolioData.profile.email;
  const subject = encodeURIComponent(`[Portfolio Contact] ${values.subject.trim()}`);
  const body = encodeURIComponent(
    `From: ${values.name.trim()} (${values.email.trim()})\n\n${values.message.trim()}`
  );
  const mailtoUrl = `mailto:${targetEmail}?subject=${subject}&body=${body}`;

  window.location.href = mailtoUrl;

  return {
    ok: true,
    method: 'mailto',
    message:
      'Your default email client was opened with your pre-filled message. Please click Send in your email app to complete delivery.',
  };
};
