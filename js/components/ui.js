/*
===============================================
 UI COMPONENTS & INTERACTIONS
 Instagram Clone - Educational Project
===============================================
*/

const UIComponents = {
  /**
   * Show loading overlay
   */
  showLoading(message = 'Loading...') {
    const overlay = document.getElementById('loadingOverlay');
    const text = overlay.querySelector('p');
    if (text) text.textContent = message;
    overlay.classList.remove('hidden');
  },

  /**
   * Hide loading overlay
   */
  hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    overlay.classList.add('hidden');
  },

  /**
   * Show success modal
   */
  showSuccessModal(title = 'Success!', message = 'Operation completed successfully') {
    const modal = document.getElementById('successModal');
    const titleEl = modal.querySelector('h2');
    const messageEl = modal.querySelector('p');
    
    if (titleEl) titleEl.textContent = title;
    if (messageEl) messageEl.textContent = message;
    
    modal.classList.remove('hidden');
    
    // Auto hide after 3 seconds
    setTimeout(() => {
      this.hideSuccessModal();
    }, 3000);
  },

  /**
   * Hide success modal
   */
  hideSuccessModal() {
    const modal = document.getElementById('successModal');
    modal.classList.add('hidden');
  },

  /**
   * Show error message for form field
   */
  showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(`${fieldId}Error`);
    
    if (field) {
      field.classList.add('error');
      field.setAttribute('aria-invalid', 'true');
    }
    
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.style.display = 'block';
    }
  },

  /**
   * Clear error message for form field
   */
  clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(`${fieldId}Error`);
    
    if (field) {
      field.classList.remove('error');
      field.removeAttribute('aria-invalid');
    }
    
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.style.display = 'none';
    }
  },

  /**
   * Clear all form errors
   */
  clearAllErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    const inputElements = document.querySelectorAll('.form-input');
    
    errorElements.forEach(el => {
      el.textContent = '';
      el.style.display = 'none';
    });
    
    inputElements.forEach(el => {
      el.classList.remove('error');
      el.removeAttribute('aria-invalid');
    });
  },

  /**
   * Update login button state
   */
  updateLoginButton(enabled = false, loading = false, text = 'Log in') {
    const btn = document.getElementById('loginBtn');
    const btnText = btn.querySelector('.btn-text');
    const spinner = btn.querySelector('.btn-spinner');
    
    if (!btn) return;
    
    btn.disabled = !enabled || loading;
    
    if (btnText) btnText.textContent = text;
    
    if (spinner) {
      spinner.classList.toggle('hidden', !loading);
    }
    
    if (loading) {
      btn.classList.add('loading');
    } else {
      btn.classList.remove('loading');
    }
  },

  /**
   * Toggle password visibility
   */
  togglePasswordVisibility() {
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.getElementById('passwordToggle');
    const toggleText = toggleBtn.querySelector('.toggle-text');
    
    if (!passwordInput || !toggleBtn) return;
    
    const isPassword = passwordInput.type === 'password';
    
    passwordInput.type = isPassword ? 'text' : 'password';
    toggleText.textContent = isPassword ? 'Hide' : 'Show';
    toggleBtn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
  },

  /**
   * Animate form shake on error
   */
  shakeForm() {
    const form = document.getElementById('loginForm');
    if (!form) return;
    
    form.style.animation = 'shake 0.5s ease-in-out';
    setTimeout(() => {
      form.style.animation = '';
    }, 500);
  },

  /**
   * Show toast notification
   */
  showToast(message, type = 'info', duration = 3000) {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <div class="toast-content">
        <span class="toast-icon">${this.getToastIcon(type)}</span>
        <span class="toast-message">${message}</span>
        <button class="toast-close" aria-label="Close notification">×</button>
      </div>
    `;
    
    // Add styles if not already added
    if (!document.querySelector('#toastStyles')) {
      const style = document.createElement('style');
      style.id = 'toastStyles';
      style.textContent = `
        .toast {
          position: fixed;
          top: 20px;
          right: 20px;
          max-width: 400px;
          background: var(--color-dark-gray);
          border: 1px solid var(--color-border);
          border-radius: var(--border-radius);
          box-shadow: var(--shadow-lg);
          z-index: 1001;
          animation: slideInRight 0.3s ease-out;
        }
        .toast-info { border-left: 4px solid var(--color-blue); }
        .toast-success { border-left: 4px solid var(--color-success); }
        .toast-error { border-left: 4px solid var(--color-error); }
        .toast-warning { border-left: 4px solid var(--color-warning); }
        .toast-content {
          display: flex;
          align-items: center;
          padding: var(--spacing-md);
          gap: var(--spacing-sm);
        }
        .toast-icon {
          font-size: 18px;
          flex-shrink: 0;
        }
        .toast-message {
          flex: 1;
          color: var(--color-text-primary);
          font-size: var(--font-size-sm);
        }
        .toast-close {
          background: none;
          border: none;
          color: var(--color-text-secondary);
          font-size: 20px;
          cursor: pointer;
          padding: 0;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: var(--transition);
        }
        .toast-close:hover {
          background: var(--color-gray);
          color: var(--color-text-primary);
        }
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
    
    document.body.appendChild(toast);
    
    // Close button functionality
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => this.hideToast(toast));
    
    // Auto-hide
    setTimeout(() => this.hideToast(toast), duration);
    
    return toast;
  },

  /**
   * Hide toast notification
   */
  hideToast(toast) {
    if (!toast) return;
    
    toast.style.animation = 'slideOutRight 0.3s ease-in-out forwards';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  },

  /**
   * Get appropriate icon for toast type
   */
  getToastIcon(type) {
    const icons = {
      info: 'ℹ️',
      success: '✅',
      error: '❌',
      warning: '⚠️'
    };
    return icons[type] || icons.info;
  },

  /**
   * Create confirmation dialog
   */
  showConfirmDialog(message, onConfirm, onCancel) {
    const dialog = document.createElement('div');
    dialog.className = 'confirm-dialog-overlay';
    dialog.innerHTML = `
      <div class="confirm-dialog">
        <div class="confirm-content">
          <p class="confirm-message">${message}</p>
          <div class="confirm-actions">
            <button class="confirm-btn confirm-cancel">Cancel</button>
            <button class="confirm-btn confirm-ok">OK</button>
          </div>
        </div>
      </div>
    `;
    
    // Add styles if not already added
    if (!document.querySelector('#confirmStyles')) {
      const style = document.createElement('style');
      style.id = 'confirmStyles';
      style.textContent = `
        .confirm-dialog-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1002;
          backdrop-filter: blur(4px);
        }
        .confirm-dialog {
          background: var(--color-dark-gray);
          border-radius: var(--border-radius);
          max-width: 400px;
          width: 90%;
          box-shadow: var(--shadow-lg);
          animation: modalSlideIn 0.3s ease-out;
        }
        .confirm-content {
          padding: var(--spacing-2xl);
        }
        .confirm-message {
          color: var(--color-text-primary);
          margin-bottom: var(--spacing-lg);
          font-size: var(--font-size-base);
          line-height: 1.5;
        }
        .confirm-actions {
          display: flex;
          gap: var(--spacing-sm);
          justify-content: flex-end;
        }
        .confirm-btn {
          padding: var(--spacing-sm) var(--spacing-md);
          border: none;
          border-radius: var(--border-radius-sm);
          font-size: var(--font-size-sm);
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition);
          min-width: 64px;
        }
        .confirm-cancel {
          background: var(--color-gray);
          color: var(--color-text-primary);
        }
        .confirm-cancel:hover {
          background: var(--color-light-gray);
        }
        .confirm-ok {
          background: var(--color-blue);
          color: white;
        }
        .confirm-ok:hover {
          background: var(--color-blue-hover);
        }
      `;
      document.head.appendChild(style);
    }
    
    document.body.appendChild(dialog);
    
    // Event listeners
    const cancelBtn = dialog.querySelector('.confirm-cancel');
    const okBtn = dialog.querySelector('.confirm-ok');
    
    cancelBtn.addEventListener('click', () => {
      document.body.removeChild(dialog);
      if (onCancel) onCancel();
    });
    
    okBtn.addEventListener('click', () => {
      document.body.removeChild(dialog);
      if (onConfirm) onConfirm();
    });
    
    // Close on overlay click
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        document.body.removeChild(dialog);
        if (onCancel) onCancel();
      }
    });
    
    // Focus on OK button
    okBtn.focus();
  },

  /**
   * Add shake animation CSS if not already added
   */
  addShakeAnimation() {
    if (document.querySelector('#shakeAnimation')) return;
    
    const style = document.createElement('style');
    style.id = 'shakeAnimation';
    style.textContent = `
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
        20%, 40%, 60%, 80% { transform: translateX(4px); }
      }
    `;
    document.head.appendChild(style);
  },

  /**
   * Initialize UI components
   */
  init() {
    this.addShakeAnimation();
    
    // Password toggle functionality
    const passwordToggle = document.getElementById('passwordToggle');
    if (passwordToggle) {
      passwordToggle.addEventListener('click', (e) => {
        e.preventDefault();
        this.togglePasswordVisibility();
      });
    }
    
    console.log('✅ UI components initialized');
  }
};

// Auto-initialize when DOM is loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => UIComponents.init());
} else {
  UIComponents.init();
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = UIComponents;
} else {
  window.UIComponents = UIComponents;
}

console.log('✅ UI components loaded');