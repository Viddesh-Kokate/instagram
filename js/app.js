/*
===============================================
 MAIN APPLICATION
 Instagram Clone - Educational Project
===============================================
*/

const App = {
  /**
   * Initialize the application
   */
  init() {
    console.log('🚀 Instagram Clone - Educational Demo Starting...');
    
    // Check if all dependencies are loaded
    this.checkDependencies();
    
    // Set up global error handling
    this.setupErrorHandling();
    
    // Initialize analytics (educational tracking)
    this.initAnalytics();
    
    console.log('✅ Application initialized successfully');
  },

  /**
   * Check if all required dependencies are loaded
   */
  checkDependencies() {
    const dependencies = [
      { name: 'Firebase', check: () => typeof firebase !== 'undefined' },
      { name: 'FirebaseUtils', check: () => typeof FirebaseUtils !== 'undefined' },
      { name: 'ValidationUtils', check: () => typeof ValidationUtils !== 'undefined' },
      { name: 'UIComponents', check: () => typeof UIComponents !== 'undefined' },
      { name: 'AuthModule', check: () => typeof AuthModule !== 'undefined' }
    ];

    const missing = dependencies.filter(dep => !dep.check());
    
    if (missing.length > 0) {
      console.warn('⚠️ Missing dependencies:', missing.map(d => d.name));
      UIComponents?.showToast(
        `Some features may not work properly. Missing: ${missing.map(d => d.name).join(', ')}`,
        'warning',
        5000
      );
    } else {
      console.log('✅ All dependencies loaded');
    }
  },

  /**
   * Set up global error handling
   */
  setupErrorHandling() {
    // Handle unhandled errors
    window.addEventListener('error', (event) => {
      console.error('Global error:', event.error);
      this.handleError(event.error, 'Global Error');
    });

    // Handle unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason);
      this.handleError(event.reason, 'Promise Rejection');
      event.preventDefault();
    });
  },

  /**
   * Handle application errors
   */
  handleError(error, context = 'Unknown') {
    const errorInfo = {
      message: error?.message || 'Unknown error',
      stack: error?.stack || 'No stack trace',
      context: context,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent
    };

    // Log to console
    console.error(`[${context}]`, errorInfo);

    // Try to save to Firebase if available
    if (window.FirebaseUtils?.isInitialized()) {
      FirebaseUtils.saveLoginAttempt({
        type: 'error',
        error: errorInfo,
        timestamp: new Date().toISOString()
      }).catch(console.warn);
    }

    // Show user-friendly message
    if (UIComponents?.showToast) {
      UIComponents.showToast(
        'Something went wrong. Please refresh the page and try again.',
        'error',
        5000
      );
    }
  },

  /**
   * Initialize educational analytics
   */
  initAnalytics() {
    try {
      // Track page load
      this.trackEvent('page_load', {
        timestamp: new Date().toISOString(),
        url: window.location.href,
        referrer: document.referrer || 'direct',
        screen: `${screen.width}x${screen.height}`,
        viewport: `${window.innerWidth}x${window.innerHeight}`,
        language: navigator.language,
        platform: navigator.platform
      });

      // Track user engagement
      let startTime = Date.now();
      window.addEventListener('beforeunload', () => {
        const timeSpent = Math.round((Date.now() - startTime) / 1000);
        this.trackEvent('page_unload', {
          timeSpent: timeSpent,
          timestamp: new Date().toISOString()
        });
      });

    } catch (error) {
      console.warn('Analytics initialization failed:', error);
    }
  },

  /**
   * Track events for educational purposes
   */
  trackEvent(eventName, data = {}) {
    try {
      const eventData = {
        event: eventName,
        ...data,
        timestamp: new Date().toISOString(),
        sessionId: this.getSessionId()
      };

      // Log to console for debugging
      console.log('📊 Event:', eventName, eventData);

      // Save to Firebase if available
      if (window.FirebaseUtils?.isInitialized()) {
        FirebaseUtils.saveLoginAttempt({
          type: 'analytics',
          ...eventData
        }).catch(console.warn);
      }

      // Store in localStorage as backup
      const events = JSON.parse(localStorage.getItem('demo_events') || '[]');
      events.push(eventData);
      
      // Keep only last 50 events
      if (events.length > 50) {
        events.splice(0, events.length - 50);
      }
      
      localStorage.setItem('demo_events', JSON.stringify(events));

    } catch (error) {
      console.warn('Event tracking failed:', error);
    }
  },

  /**
   * Get or create session ID
   */
  getSessionId() {
    let sessionId = sessionStorage.getItem('demo_session_id');
    if (!sessionId) {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem('demo_session_id', sessionId);
    }
    return sessionId;
  },

  /**
   * Get demo statistics
   */
  getStats() {
    try {
      const events = JSON.parse(localStorage.getItem('demo_events') || '[]');
      const stats = {
        totalEvents: events.length,
        eventTypes: {},
        lastActivity: events.length > 0 ? events[events.length - 1].timestamp : null,
        sessionId: this.getSessionId()
      };

      // Count event types
      events.forEach(event => {
        stats.eventTypes[event.event] = (stats.eventTypes[event.event] || 0) + 1;
      });

      return stats;
    } catch (error) {
      console.warn('Failed to get stats:', error);
      return { error: 'Failed to load statistics' };
    }
  },

  /**
   * Reset demo data
   */
  resetDemo() {
    try {
      // Clear local storage
      localStorage.removeItem('demo_events');
      localStorage.removeItem('demoUser');
      
      // Clear session storage
      sessionStorage.clear();
      
      // Reset rate limiting
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('rateLimit_')) {
          localStorage.removeItem(key);
        }
      });

      // Reset form
      if (window.AuthModule?.resetLoginForm) {
        AuthModule.resetLoginForm();
      }

      UIComponents?.showToast('Demo data reset successfully', 'success');
      
      console.log('🔄 Demo data reset');
      
    } catch (error) {
      console.error('Failed to reset demo:', error);
      UIComponents?.showToast('Failed to reset demo data', 'error');
    }
  }
};

// Initialize app when DOM is loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    // Small delay to ensure all modules are loaded
    setTimeout(() => App.init(), 100);
  });
} else {
  setTimeout(() => App.init(), 100);
}

// Make app available globally for debugging
window.InstagramDemo = App;

// Add keyboard shortcuts for demo
document.addEventListener('keydown', (e) => {
  // Ctrl/Cmd + R + D = Reset Demo
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'R') {
    e.preventDefault();
    App.resetDemo();
  }
  
  // Ctrl/Cmd + S = Show Stats
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'S') {
    e.preventDefault();
    console.table(App.getStats());
    UIComponents?.showToast('Check console for demo statistics', 'info');
  }
});

console.log('📱 Instagram Clone Demo loaded. Press Ctrl+Shift+R to reset, Ctrl+Shift+S for stats');