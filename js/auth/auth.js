/*
===============================================
 AUTHENTICATION MODULE
 Instagram Clone - Educational Project
===============================================
*/

const AuthModule = {
  /**
   * Handle form submission
   */
  async handleLogin(formData) {
    const username = formData.get('username')?.trim();
    const password = formData.get('password');
    
    // Clear previous errors
    UIComponents.clearAllErrors();
    
    // Client-side validation
    const validation = ValidationUtils.validateLoginForm(username, password);
    if (!validation.isValid) {
      this.showValidationErrors(validation.errors);
      UIComponents.shakeForm();
      return { success: false, errors: validation.errors };
    }
    
    // Check for spam content
    if (ValidationUtils.isSpamContent(username) || ValidationUtils.isSpamContent(password)) {
      UIComponents.showFieldError('username', 'Invalid input detected');
      UIComponents.shakeForm();
      return { success: false, error: 'Invalid input' };
    }
    
    // Rate limiting check
    const clientIP = await this.getClientIdentifier();
    const rateCheck = ValidationUtils.checkRateLimit(clientIP);
    if (!rateCheck.allowed) {
      const message = `Too many login attempts. Please try again in ${rateCheck.timeUntilReset} minutes.`;
      UIComponents.showToast(message, 'error', 5000);
      return { success: false, error: message };
    }
    
    // Show loading state
    UIComponents.updateLoginButton(false, true, 'Logging in...');
    UIComponents.showLoading('Authenticating...');
    
    try {
      // Save login attempt to Firebase (educational purposes)
      await this.saveLoginAttempt({
        username: username,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        success: false // Will update if successful
      });
      
      // Simulate authentication delay (educational demo)
      await this.simulateAuthDelay();
      
      // For educational purposes - always show success
      // In a real app, you'd authenticate against Firebase Auth
      const authResult = await this.authenticateUser(username, password);
      
      if (authResult.success) {
        // Update login attempt as successful
        await this.updateLoginAttemptStatus(authResult.attemptId, true);
        
        // Show success
        UIComponents.hideLoading();
        UIComponents.updateLoginButton(false, false, 'Success!');
        
        // Show success modal and redirect
        UIComponents.showSuccessModal(
          'Welcome back!', 
          'Login successful. Redirecting to your feed...'
        );
        
        // Simulate redirect after delay
        setTimeout(() => {
          this.handleSuccessfulLogin(authResult.user);
        }, 2000);
        
        return { success: true, user: authResult.user };
      } else {
        throw new Error(authResult.error || 'Authentication failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      
      // Hide loading and show error
      UIComponents.hideLoading();
      UIComponents.updateLoginButton(true, false, 'Log in');
      
      const errorMessage = ValidationUtils.formatErrorMessage(error);
      UIComponents.showToast(errorMessage, 'error', 5000);
      UIComponents.shakeForm();
      
      return { success: false, error: errorMessage };
    }
  },

  /**
   * Save login attempt to Firebase
   */
  async saveLoginAttempt(data) {
    try {
      if (window.FirebaseUtils && FirebaseUtils.isInitialized()) {
        const result = await FirebaseUtils.saveLoginAttempt(data);
        return result.id;
      } else {
        // Fallback for demo without Firebase
        console.log('Demo login attempt:', data);
        return 'demo-' + Date.now();
      }
    } catch (error) {
      console.warn('Failed to save login attempt:', error);
      return null;
    }
  },

  /**
   * Update login attempt status
   */
  async updateLoginAttemptStatus(attemptId, success) {
    try {
      if (window.FirebaseUtils && FirebaseUtils.isInitialized() && attemptId) {
        // Update Firestore document
        await window.firebaseDb.collection('loginAttempts').doc(attemptId).update({
          success: success,
          completedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      }
    } catch (error) {
      console.warn('Failed to update login attempt status:', error);
    }
  },

  /**
   * Authenticate user (educational demo)
   */
  async authenticateUser(username, password) {
    // In a real application, you would:
    // 1. Use Firebase Auth or your authentication service
    // 2. Verify credentials against your user database
    // 3. Return user data if successful
    
    try {
      // Try Firebase Auth if configured
      if (window.FirebaseUtils && FirebaseUtils.isInitialized()) {
        // Check if input is email for Firebase Auth
        if (ValidationUtils.isValidEmail(username)) {
          return await FirebaseUtils.signInUser(username, password);
        }
      }
      
      // Educational demo fallback
      await this.simulateAuthDelay();
      
      // Demo: Accept any reasonable username/password combination
      if (username && password && password.length >= 6) {
        return {
          success: true,
          user: {
            id: ValidationUtils.generateSecureId(),
            username: username,
            email: ValidationUtils.isValidEmail(username) ? username : `${username}@demo.com`,
            displayName: username,
            isDemo: true,
            loginTime: new Date().toISOString()
          }
        };
      } else {
        return {
          success: false,
          error: 'Invalid credentials'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Authentication failed'
      };
    }
  },

  /**
   * Handle successful login
   */
  handleSuccessfulLogin(user) {
    // Store user session (educational demo)
    try {
      sessionStorage.setItem('demoUser', JSON.stringify({
        ...user,
        loginTime: new Date().toISOString()
      }));
    } catch (error) {
      console.warn('Failed to store user session:', error);
    }
    
    // Educational demo: Show completion message instead of redirect
    UIComponents.showConfirmDialog(
      `Educational Demo Complete!\n\nUser: ${user.username}\nLogin Time: ${new Date().toLocaleString()}\n\nIn a real application, you would be redirected to the Instagram feed.`,
      () => {
        // Reset form for another demo
        this.resetLoginForm();
        UIComponents.showToast('Form reset for another demo', 'info');
      },
      () => {
        // Reset form
        this.resetLoginForm();
      }
    );
  },

  /**
   * Reset login form
   */
  resetLoginForm() {
    const form = document.getElementById('loginForm');
    if (form) {
      form.reset();
      UIComponents.clearAllErrors();
      UIComponents.updateLoginButton(false, false, 'Log in');
    }
  },

  /**
   * Show validation errors
   */
  showValidationErrors(errors) {
    Object.entries(errors).forEach(([field, message]) => {
      UIComponents.showFieldError(field, message);
    });
  },

  /**
   * Get client identifier for rate limiting
   */
  async getClientIdentifier() {
    try {
      // Try to get a stable client identifier
      if ('serviceWorker' in navigator) {
        // Use a combination of user agent and screen resolution as identifier
        const identifier = btoa(`${navigator.userAgent}-${screen.width}x${screen.height}`);
        return identifier.substring(0, 32);
      }
      
      // Fallback to IP-like identifier
      return 'client-' + Date.now().toString(36);
    } catch (error) {
      return 'unknown-client';
    }
  },

  /**
   * Simulate authentication delay
   */
  async simulateAuthDelay() {
    const delay = Math.random() * 1000 + 500; // 500-1500ms
    return new Promise(resolve => setTimeout(resolve, delay));
  },

  /**
   * Handle Facebook login (educational demo)
   */
  handleFacebookLogin() {
    UIComponents.showConfirmDialog(
      'Educational Demo: Facebook Login\n\nThis would normally integrate with Facebook Login API. For this demo, it\'s just a placeholder.',
      () => {
        UIComponents.showToast('Facebook login not implemented in demo', 'info');
      }
    );
  },

  /**
   * Handle forgot password
   */
  handleForgotPassword() {
    UIComponents.showConfirmDialog(
      'Educational Demo: Password Reset\n\nThis would normally send a password reset email. For this demo, it\'s just a placeholder.',
      () => {
        UIComponents.showToast('Password reset not implemented in demo', 'info');
      }
    );
  },

  /**
   * Handle signup link
   */
  handleSignupLink() {
    UIComponents.showConfirmDialog(
      'Educational Demo: Sign Up\n\nThis would normally navigate to a signup page. For this demo, it\'s just a placeholder.',
      () => {
        UIComponents.showToast('Signup page not implemented in demo', 'info');
      }
    );
  },

  /**
   * Validate form in real-time
   */
  validateFormRealtime() {
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    
    if (!usernameInput || !passwordInput) return;
    
    const validateAndUpdateButton = () => {
      const username = usernameInput.value.trim();
      const password = passwordInput.value;
      
      // Clear errors on input
      UIComponents.clearFieldError('username');
      UIComponents.clearFieldError('password');
      
      // Check if form is valid for button state
      const isValid = username && password && password.length >= 6;
      UIComponents.updateLoginButton(isValid, false);
    };
    
    // Add event listeners
    usernameInput.addEventListener('input', validateAndUpdateButton);
    passwordInput.addEventListener('input', validateAndUpdateButton);
    
    // Initial validation
    validateAndUpdateButton();
  },

  /**
   * Initialize authentication module
   */
  init() {
    // Form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(loginForm);
        await this.handleLogin(formData);
      });
    }
    
    // Social and link handlers
    const facebookBtn = document.getElementById('facebookLogin');
    if (facebookBtn) {
      facebookBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleFacebookLogin();
      });
    }
    
    const forgotLink = document.getElementById('forgotPassword');
    if (forgotLink) {
      forgotLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleForgotPassword();
      });
    }
    
    const signupLink = document.getElementById('signupLink');
    if (signupLink) {
      signupLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleSignupLink();
      });
    }
    
    // Real-time validation
    this.validateFormRealtime();
    
    console.log('✅ Authentication module initialized');
  }
};

// Auto-initialize when DOM is loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => AuthModule.init());
} else {
  AuthModule.init();
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AuthModule;
} else {
  window.AuthModule = AuthModule;
}

console.log('✅ Authentication module loaded');