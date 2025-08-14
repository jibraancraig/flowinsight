// Initialize Lucide icons
lucide.createIcons();

// Login System
class LoginSystem {
  constructor() {
    this.isAuthenticated = false;
    this.user = null;
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.checkAuthStatus();
  }

  setupEventListeners() {
    // Login form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    }

    // Signup form submission
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
      signupForm.addEventListener('submit', (e) => this.handleSignup(e));
    }

    // Social login buttons
    document.addEventListener('click', (e) => {
      if (e.target.closest('.social-btn')) {
        const btn = e.target.closest('.social-btn');
        if (btn.classList.contains('google-btn')) {
          this.socialLogin('google');
        } else if (btn.classList.contains('github-btn')) {
          this.socialLogin('github');
        }
      }
    });
  }

  checkAuthStatus() {
    // Check if user is already logged in
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    
    if (token && userData) {
      try {
        this.user = JSON.parse(userData);
        this.isAuthenticated = true;
        this.redirectToDashboard();
      } catch (error) {
        console.error('Error parsing user data:', error);
        this.logout();
      }
    }
  }

  async handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    if (!email || !password) {
      this.showToast('Please fill in all fields', 'error');
      return;
    }

    this.setLoadingState(true);
    
    try {
      // Simulate API call (replace with real authentication)
      const user = await this.authenticateUser(email, password);
      
      if (user) {
        this.loginSuccess(user, rememberMe);
      } else {
        this.showToast('Invalid email or password', 'error');
      }
    } catch (error) {
      console.error('Login error:', error);
      this.showToast('Login failed. Please try again.', 'error');
    } finally {
      this.setLoadingState(false);
    }
  }

  async handleSignup(e) {
    e.preventDefault();
    
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      this.showToast('Please fill in all fields', 'error');
      return;
    }
    
    if (password !== confirmPassword) {
      this.showToast('Passwords do not match', 'error');
      return;
    }
    
    if (password.length < 6) {
      this.showToast('Password must be at least 6 characters', 'error');
      return;
    }

    try {
      // Simulate API call (replace with real signup)
      const user = await this.createUser({ firstName, lastName, email, password });
      
      if (user) {
        this.showToast('Account created successfully! Please log in.', 'success');
        this.hideSignup();
        this.clearSignupForm();
      }
    } catch (error) {
      console.error('Signup error:', error);
      this.showToast('Signup failed. Please try again.', 'error');
    }
  }

  async authenticateUser(email, password) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock authentication (replace with real API call)
    if (email === 'demo@example.com' && password === 'password') {
      return {
        id: '1',
        firstName: 'Demo',
        lastName: 'User',
        email: 'demo@example.com',
        profileImageUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150'
      };
    }
    
    // For demo purposes, accept any email/password combination
    if (email && password) {
      return {
        id: Date.now().toString(),
        firstName: email.split('@')[0],
        lastName: 'User',
        email: email,
        profileImageUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150'
      };
    }
    
    return null;
  }

  async createUser(userData) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock user creation (replace with real API call)
    return {
      id: Date.now().toString(),
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      profileImageUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150'
    };
  }

  loginSuccess(user, rememberMe) {
    this.user = user;
    this.isAuthenticated = true;
    
    // Generate mock token
    const token = 'mock_token_' + Date.now();
    
    // Store authentication data
    localStorage.setItem('authToken', token);
    localStorage.setItem('userData', JSON.stringify(user));
    
    if (rememberMe) {
      localStorage.setItem('rememberMe', 'true');
    }
    
    this.showToast(`Welcome back, ${user.firstName}!`, 'success');
    
    // Redirect to dashboard after a short delay
    setTimeout(() => {
      this.redirectToDashboard();
    }, 1000);
  }

  logout() {
    this.user = null;
    this.isAuthenticated = false;
    
    // Clear stored data
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('rememberMe');
    
    // Redirect to login
    window.location.href = 'login.html';
  }

  redirectToDashboard() {
    // Check if we're already on the dashboard
    if (window.location.pathname.includes('index.html') || 
        window.location.pathname.endsWith('/')) {
      return;
    }
    
    // Redirect to dashboard
    window.location.href = 'index.html';
  }

  setLoadingState(loading) {
    const loginBtn = document.getElementById('loginBtn');
    const btnText = loginBtn.querySelector('.btn-text');
    const btnLoader = loginBtn.querySelector('.btn-loader');
    
    if (loading) {
      btnText.style.display = 'none';
      btnLoader.style.display = 'flex';
      loginBtn.disabled = true;
    } else {
      btnText.style.display = 'block';
      btnLoader.style.display = 'none';
      loginBtn.disabled = false;
    }
  }

  socialLogin(provider) {
    this.showToast(`Logging in with ${provider}...`, 'info');
    
    // Simulate social login (replace with real OAuth)
    setTimeout(() => {
      this.showToast(`${provider} login not implemented yet`, 'info');
    }, 1000);
  }

  showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = this.getToastIcon(type);
    
    toast.innerHTML = `
      <div class="toast-icon">${icon}</div>
      <div class="toast-content">
        <div class="toast-title">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
        <div class="toast-description">${message}</div>
      </div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (toast.parentElement) {
        toast.remove();
      }
    }, 5000);
  }

  getToastIcon(type) {
    switch (type) {
      case 'success':
        return '<i data-lucide="check-circle"></i>';
      case 'error':
        return '<i data-lucide="alert-circle"></i>';
      case 'info':
      default:
        return '<i data-lucide="info"></i>';
    }
  }

  clearSignupForm() {
    document.getElementById('signupForm').reset();
  }
}

// Modal Functions
function showSignup() {
  const modal = document.getElementById('signupModal');
  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function hideSignup() {
  const modal = document.getElementById('signupModal');
  modal.classList.remove('show');
  document.body.style.overflow = 'auto';
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
  const modal = document.getElementById('signupModal');
  if (e.target === modal) {
    hideSignup();
  }
});

// Initialize login system
const loginSystem = new LoginSystem();

// Export for global access
window.loginSystem = loginSystem;
window.showSignup = showSignup;
window.hideSignup = hideSignup;
window.socialLogin = (provider) => loginSystem.socialLogin(provider); 