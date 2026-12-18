export const isValidGmailAddress = (value) => {
  if (typeof value !== 'string') return false;
  const email = value.trim();
  return /^(?=.{1,30}@gmail\.com$)[A-Za-z0-9]+(?:\.[A-Za-z0-9]+)*@gmail\.com$/i.test(email);
};

export const isValidRegistrationPassword = (value) =>
  typeof value === 'string' &&
  value.length >= 8 &&
  /[A-Z]/.test(value) &&
  /[a-z]/.test(value) &&
  /\d/.test(value) &&
  /[^A-Za-z0-9]/.test(value);

export const REGISTRATION_PASSWORD_HELP =
  'Use at least 8 characters with an uppercase letter, a lowercase letter, a number, and a special character.';
