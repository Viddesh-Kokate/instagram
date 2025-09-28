/*
===============================================
 VALIDATION UTILITIES
 Instagram Clone - Educational Project
===============================================
*/

const ValidationUtils = {
  /**
   * Email validation regex
   */
  emailRegex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,

  /**
   * Phone number validation regex (basic)
   */
  phoneRegex: /^\+?[\d\s\-\(\)]{10,}$/,

  /**
   * Username validation regex (Instagram-like)
   */
  usernameRegex: /^[a-zA-Z0-9._]{1,30}$/,

  /**
   * Validate email address
   */
  isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;
    return this.emailRegex.test(email.trim());
  },

  /**
   * Validate phone number
   */
  isValidPhone(phone) {
    if (!phone || typeof phone !== 'string') return false;
    return this.phoneRegex.test(phone.trim());
  },

  /**
   * Validate username
   */
  isValidUsername(username) {
    if (!username || typeof username !== 'string') return false;
    const trimmed = username.trim();
    return trimmed.length >= 1 && this.usernameRegex.test(trimmed);
  },

  /**
   * Validate username/email/phone combination
   */
  isValidUsernameOrEmailOrPhone(input) {
    if (!input || typeof input !== 'string') return false;
    const trimmed = input.trim();
    
    return this.isValidEmail(trimmed) || 
           this.isValidPhone(trimmed) || 
           this.isValidUsername(trimmed);
  },

  /**
   * Validate password
   */
  isValidPassword(password) {
    if (!password || typeof password !== 'string') return false;
    return password.length >= 6;
  },

  /**
   * Get password strength
   */
  getPasswordStrength(password) {
    if (!password) return { score: 0, text: 'No password', color: '#ed4956' };
    
    let score = 0;
    const checks = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      numbers: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    
    score = Object.values(checks).filter(Boolean).length;
    
    const strengths = [
      { score: 0, text: 'Very weak', color: '#ed4956' },
      { score: 1, text: 'Weak', color: '#fd5949' },
      { score: 2, text: 'Fair', color: '#ffaa00' },
      { score: 3, text: 'Good', color: '#00c851' },
      { score: 4, text: 'Strong', color: '#007e33' },
      { score: 5, text: 'Very strong', color: '#004d1f' }
    ];
    
    return strengths[score] || strengths[0];
  },

  /**
   * Sanitize input string
   */
  sanitizeInput(input) {
    if (typeof input !== 'string') return '';
    return input.trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  },

  /**
   * Validate form data
   */
  validateLoginForm(username, password) {
    const errors = {};
    
    // Validate username/email/phone
    if (!username || !username.trim()) {
      errors.username = 'Username, email, or phone number is required';
    } else if (!this.isValidUsernameOrEmailOrPhone(username)) {
      errors.username = 'Please enter a valid username, email, or phone number';
    }
    
    // Validate password
    if (!password) {
      errors.password = 'Password is required';
    } else if (!this.isValidPassword(password)) {
      errors.password = 'Password must be at least 6 characters long';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  /**
   * Validate signup form data
   */
  validateSignupForm(email, username, password, confirmPassword) {
    const errors = {};
    
    // Validate email
    if (!email || !email.trim()) {
      errors.email = 'Email is required';
    } else if (!this.isValidEmail(email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    // Validate username
    if (!username || !username.trim()) {
      errors.username = 'Username is required';
    } else if (!this.isValidUsername(username)) {
      errors.username = 'Username can only contain letters, numbers, dots, and underscores';
    } else if (username.length > 30) {
      errors.username = 'Username cannot be longer than 30 characters';
    }
    
    // Validate password
    if (!password) {
      errors.password = 'Password is required';
    } else if (!this.isValidPassword(password)) {
      errors.password = 'Password must be at least 6 characters long';
    }
    
    // Validate password confirmation
    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  /**
   * Format error messages for display
   */
  formatErrorMessage(error) {
    if (!error) return '';
    
    // Firebase error codes to user-friendly messages
    const errorMessages = {
      'auth/user-not-found': 'No account found with this email address',
      'auth/wrong-password': 'Incorrect password. Please try again',
      'auth/invalid-email': 'Please enter a valid email address',
      'auth/user-disabled': 'This account has been disabled',
      'auth/too-many-requests': 'Too many failed attempts. Please try again later',
      'auth/email-already-in-use': 'An account with this email already exists',
      'auth/weak-password': 'Password should be at least 6 characters long',
      'auth/network-request-failed': 'Network error. Please check your connection',
      'auth/invalid-credential': 'Invalid credentials. Please check your username and password'
    };
    
    // If it's a Firebase error code, return the friendly message
    if (errorMessages[error]) {
      return errorMessages[error];
    }
    
    // If it's already a user-friendly message, return as-is
    if (typeof error === 'string') {
      return error;
    }
    
    // If it's an error object, try to extract the message
    if (error.message) {
      return errorMessages[error.code] || error.message;
    }
    
    return 'An error occurred. Please try again';
  },

  /**
   * Rate limiting check
   */
  checkRateLimit(key, maxAttempts = 5, windowMs = 15 * 60 * 1000) {
    const now = Date.now();
    const storageKey = `rateLimit_${key}`;
    
    try {
      let attempts = JSON.parse(localStorage.getItem(storageKey) || '[]');
      
      // Remove old attempts outside the window
      attempts = attempts.filter(timestamp => now - timestamp < windowMs);
      
      // Check if we're at the limit
      if (attempts.length >= maxAttempts) {
        const oldestAttempt = Math.min(...attempts);
        const timeUntilReset = windowMs - (now - oldestAttempt);
        return {
          allowed: false,
          timeUntilReset: Math.ceil(timeUntilReset / 1000 / 60) // minutes
        };
      }
      
      // Add current attempt
      attempts.push(now);
      localStorage.setItem(storageKey, JSON.stringify(attempts));
      
      return { allowed: true };
    } catch (error) {
      console.warn('Rate limiting storage error:', error);
      return { allowed: true }; // Fail open
    }
  },

  /**
   * Check if input is likely spam/malicious
   */
  isSpamContent(input) {
    if (!input || typeof input !== 'string') return false;
    
    const spamPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+\s*=/i,
      /data:text\/html/i,
      /vbscript:/i
    ];
    
    return spamPatterns.some(pattern => pattern.test(input));
  },

  /**
   * Generate secure random string
   */
  generateSecureId(length = 16) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    
    if (window.crypto && window.crypto.getRandomValues) {
      const array = new Uint8Array(length);
      window.crypto.getRandomValues(array);
      for (let i = 0; i < length; i++) {
        result += chars[array[i] % chars.length];
      }
    } else {
      // Fallback for older browsers
      for (let i = 0; i < length; i++) {
        result += chars[Math.floor(Math.random() * chars.length)];
      }
    }
    
    return result;
  }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ValidationUtils;
} else {
  window.ValidationUtils = ValidationUtils;
}

console.log('✅ Validation utils loaded');