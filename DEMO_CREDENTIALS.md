# Demo Login Credentials

## 🚀 **Quick Start - Test the Login System**

### **Option 1: Use Demo Account**
- **Email:** `demo@example.com`
- **Password:** `password`

### **Option 2: Create Any Account**
You can use any email and password combination (minimum 6 characters) to test the system.

**Examples:**
- **Email:** `test@example.com`
- **Password:** `123456`

- **Email:** `user@workflow.com`
- **Password:** `workflow123`

## 🔐 **How It Works**

1. **Open** `login.html` in your browser
2. **Enter** any email and password (6+ characters)
3. **Click** "Sign In" button
4. **Get redirected** to the dashboard automatically

## 📱 **Features Available**

- ✅ **User Authentication** - Login/logout system
- ✅ **Session Management** - Remember me functionality
- ✅ **Protected Routes** - Dashboard requires login
- ✅ **User Profile** - Displays logged-in user info
- ✅ **Responsive Design** - Works on all devices
- ✅ **Toast Notifications** - Success/error feedback
- ✅ **Form Validation** - Input validation and error handling

## 🔄 **Testing Flow**

1. **Login Page** → Enter credentials
2. **Dashboard** → View protected content
3. **Logout** → Click logout button
4. **Redirect** → Back to login page

## 🛠 **Customization**

To integrate with a real backend:
1. Update `auth.js` with your API endpoints
2. Replace mock authentication in `authenticateUser()` method
3. Update `createUser()` method for real user registration
4. Configure social login providers (Google, GitHub)

## 📁 **Files Created**

- `login.html` - Login page with modern design
- `login-styles.css` - Professional styling and animations
- `login.js` - Authentication logic and form handling
- `auth-middleware.js` - Route protection and auth checks

## 🎯 **Next Steps**

1. **Test the login system** with demo credentials
2. **Deploy to Vercel** with the new authentication
3. **Customize** the design or functionality as needed
4. **Integrate** with your backend API when ready

---

**Note:** This is a frontend-only implementation for demonstration purposes. In production, you'll want to integrate with a secure backend authentication system. 