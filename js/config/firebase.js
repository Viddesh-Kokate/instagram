/*
===============================================
 FIREBASE CONFIGURATION
 Instagram Clone - Educational Project
===============================================
*/

// Firebase configuration object
// IMPORTANT: Replace these values with your actual Firebase config
const firebaseConfig = {
  apiKey: "your-api-key-here",
  authDomain: "your-project.firebaseapp.com", 
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};

// Initialize Firebase
let app;
let auth;
let db;

try {
  // Initialize Firebase app
  app = firebase.initializeApp(firebaseConfig);
  
  // Initialize Firebase Auth
  auth = firebase.auth();
  
  // Initialize Firestore
  db = firebase.firestore();
  
  console.log('✅ Firebase initialized successfully');
} catch (error) {
  console.error('❌ Firebase initialization failed:', error);
  
  // Show error to user if Firebase fails to initialize
  document.addEventListener('DOMContentLoaded', () => {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'firebase-error';
    errorDiv.innerHTML = `
      <div class="error-content">
        <h3>🔧 Setup Required</h3>
        <p>Please configure Firebase credentials in <code>js/config/firebase.js</code></p>
        <details>
          <summary>Setup Instructions</summary>
          <ol>
            <li>Create a Firebase project at <a href="https://console.firebase.google.com" target="_blank">Firebase Console</a></li>
            <li>Enable Authentication and Firestore</li>
            <li>Copy your config and replace the placeholder values</li>
          </ol>
        </details>
      </div>
    `;
    
    // Add error styles
    const style = document.createElement('style');
    style.textContent = `
      .firebase-error {
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ff4444;
        color: white;
        padding: 20px;
        border-radius: 8px;
        max-width: 400px;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      }
      .firebase-error h3 {
        margin: 0 0 10px 0;
        font-size: 16px;
      }
      .firebase-error p {
        margin: 0 0 10px 0;
        font-size: 14px;
      }
      .firebase-error code {
        background: rgba(255,255,255,0.2);
        padding: 2px 4px;
        border-radius: 3px;
        font-family: monospace;
      }
      .firebase-error details {
        margin-top: 10px;
      }
      .firebase-error summary {
        cursor: pointer;
        font-weight: bold;
      }
      .firebase-error ol {
        margin: 10px 0 0 20px;
      }
      .firebase-error a {
        color: #lightblue;
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(errorDiv);
  });
}

// Firebase utility functions
const FirebaseUtils = {
  /**
   * Check if Firebase is properly initialized
   */
  isInitialized() {
    return app && auth && db;
  },

  /**
   * Get current user
   */
  getCurrentUser() {
    return auth?.currentUser || null;
  },

  /**
   * Save login attempt to Firestore
   */
  async saveLoginAttempt(data) {
    if (!this.isInitialized()) {
      console.warn('Firebase not initialized - login attempt not saved');
      return { success: false, error: 'Firebase not configured' };
    }

    try {
      const docRef = await db.collection('loginAttempts').add({
        ...data,
        timestamp: firebase.firestore.FieldValue.serverTimestamp(),
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        language: navigator.language,
        screenResolution: `${screen.width}x${screen.height}`,
        timezoneOffset: new Date().getTimezoneOffset()
      });

      console.log('✅ Login attempt saved with ID:', docRef.id);
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('❌ Error saving login attempt:', error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Create user account (educational demo)
   */
  async createUserAccount(username, email, password) {
    if (!this.isInitialized()) {
      return { success: false, error: 'Firebase not configured' };
    }

    try {
      // Create auth user
      const userCredential = await auth.createUserWithEmailAndPassword(email, password);
      const user = userCredential.user;

      // Update profile with username
      await user.updateProfile({
        displayName: username
      });

      // Save additional user data to Firestore
      await db.collection('users').doc(user.uid).set({
        username: username,
        email: email,
        displayName: username,
        photoURL: user.photoURL || null,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        lastLoginAt: firebase.firestore.FieldValue.serverTimestamp(),
        isEducationalDemo: true
      });

      return { success: true, user: user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  /**
   * Sign in user
   */
  async signInUser(email, password) {
    if (!this.isInitialized()) {
      return { success: false, error: 'Firebase not configured' };
    }

    try {
      const userCredential = await auth.signInWithEmailAndPassword(email, password);
      const user = userCredential.user;

      // Update last login time
      await db.collection('users').doc(user.uid).update({
        lastLoginAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      return { success: true, user: user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  /**
   * Sign out user
   */
  async signOutUser() {
    if (!this.isInitialized()) {
      return { success: false, error: 'Firebase not configured' };
    }

    try {
      await auth.signOut();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  /**
   * Listen for auth state changes
   */
  onAuthStateChanged(callback) {
    if (!this.isInitialized()) {
      console.warn('Firebase not initialized - auth state listener not set');
      return () => {}; // Return empty unsubscribe function
    }

    return auth.onAuthStateChanged(callback);
  },

  /**
   * Get user statistics (for demo purposes)
   */
  async getUserStats() {
    if (!this.isInitialized()) {
      return { success: false, error: 'Firebase not configured' };
    }

    try {
      const snapshot = await db.collection('loginAttempts')
        .orderBy('timestamp', 'desc')
        .limit(10)
        .get();

      const attempts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      return { success: true, attempts };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  /**
   * Send password reset email
   */
  async sendPasswordReset(email) {
    if (!this.isInitialized()) {
      return { success: false, error: 'Firebase not configured' };
    }

    try {
      await auth.sendPasswordResetEmail(email);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { FirebaseUtils, auth, db };
} else {
  window.FirebaseUtils = FirebaseUtils;
  window.firebaseAuth = auth;
  window.firebaseDb = db;
}

console.log('🔥 Firebase config loaded');

/*
===============================================
 SETUP INSTRUCTIONS:
 
 1. Go to https://console.firebase.google.com
 2. Create a new project or select existing one
 3. Go to Project Settings → General → Your apps
 4. Click "Add app" and select Web app
 5. Copy the config object and replace the placeholder above
 6. Enable Authentication (Email/Password)
 7. Enable Firestore Database
 8. Set up Firestore security rules for your use case
 
 Example Firestore rules for development:
 ```
 rules_version = '2';
 service cloud.firestore {
   match /databases/{database}/documents {
     match /{document=**} {
       allow read, write: if request.auth != null;
     }
     match /loginAttempts/{document} {
       allow create: if true;
       allow read: if request.auth != null;
     }
   }
 }
 ```
===============================================
*/