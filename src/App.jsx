import React, { useState } from 'react';
import { 
  Building, FileText, CheckCircle, BarChart2, Shield, User, LogOut, 
  Search, SlidersHorizontal, Plus, AlertCircle, Eye, Share2, Trash2, 
  Mail, Lock, Phone, UserCheck, KeyRound, ExternalLink, HelpCircle
} from 'lucide-react';
import './App.css';

// Import subcomponents
import BillUploadStep from './components/BillUploadStep';
import BillExtractionPreview from './components/BillExtractionPreview';
import FacilitySpecsStep from './components/FacilitySpecsStep';
import ReviewStep from './components/ReviewStep';
import ProgressStep from './components/ProgressStep';
import ReportView from './components/ReportView';

export default function App() {
  // Navigation & User State
  const [currentView, setCurrentView] = useState('signup'); // signup, login, verify-email, forgot-password, reset-password, dashboard, reports, account, wizard, view-report
  const [user, setUser] = useState(null);
  
  // App Data (Starts empty as requested by user)
  const [reports, setReports] = useState([]);
  const [activeReportId, setActiveReportId] = useState(null);
  
  // Wizard flow states
  const [wizardStep, setWizardStep] = useState(1); // 1 = Upload, 2 = Preview, 3 = Specs, 4 = Review, 5 = Progress
  const [wizardData, setWizardData] = useState({
    files: [],
    extractedData: [],
    companyName: '',
    address: '',
    lga: '',
    buildingType: '',
    roofArea: '',
    roofCondition: 'Fair',
    generatorCapacity: '',
    latitude: '',
    longitude: ''
  });

  // Auth Inputs
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authFirstName, setAuthFirstName] = useState('');
  const [authLastName, setAuthLastName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authCompany, setAuthCompany] = useState('');
  const [authType, setAuthType] = useState('Solar Engineer');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Forgot/Reset states
  const [resetEmail, setResetEmail] = useState('');
  const [resetPassword1, setResetPassword1] = useState('');
  const [resetPassword2, setResetPassword2] = useState('');

  // Dropdown menus
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // Search & Filter state for Reports page
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('Newest First');

  // Navigate helper
  const navigateTo = (view) => {
    setProfileDropdownOpen(false);
    setCurrentView(view);
  };

  // Auth Handlers
  const handleSignUp = (e) => {
    e.preventDefault();
    setAuthError('');
    if (!agreeTerms) {
      setAuthError('You must agree to the terms and privacy policy.');
      return;
    }
    // Validation
    if (!authEmail.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (authPassword.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    
    // Simulate signup success -> Go to verification page
    setAuthSuccess('Account created successfully! A verification code has been sent to your email.');
    setTimeout(() => {
      navigateTo('verify-email');
    }, 1000);
  };

  const handleVerifyEmail = () => {
    // Populate user state
    setUser({
      firstName: authFirstName || 'Chioma',
      lastName: authLastName || 'Okafor',
      email: authEmail || 'chioma@solarcompany.ng',
      company: authCompany || 'SunWise Solar Solutions',
      userType: authType || 'Solar Engineer'
    });
    setAuthSuccess('');
    navigateTo('dashboard');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setAuthError('');
    if (!authEmail.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (!authPassword) {
      setAuthError('Password is required.');
      return;
    }
    
    // Simulate login success
    setUser({
      firstName: 'Chioma',
      lastName: 'Okafor',
      email: authEmail,
      company: 'SunWise Solar Solutions',
      userType: 'Solar Engineer'
    });
    navigateTo('dashboard');
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    setAuthSuccess('Password reset link sent! Check your email (expires in 24 hours).');
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (resetPassword1 !== resetPassword2) {
      setAuthError('Passwords do not match.');
      return;
    }
    if (resetPassword1.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    setAuthSuccess('Password successfully reset! Redirecting to login...');
    setTimeout(() => {
      navigateTo('login');
    }, 1500);
  };

  const handleLogout = () => {
    setUser(null);
    // Reset forms
    setAuthEmail('');
    setAuthPassword('');
    setAuthFirstName('');
    setAuthLastName('');
    setAuthPhone('');
    setAuthCompany('');
    setAuthSuccess('');
    setAuthError('');
    navigateTo('login');
  };

  // Wizard handlers
  const startWizard = () => {
    setWizardStep(1);
    setWizardData({
      files: [],
      extractedData: [],
      companyName: '',
      address: '',
      lga: '',
      buildingType: '',
      roofArea: '',
      roofCondition: 'Fair',
      generatorCapacity: '',
      latitude: '',
      longitude: ''
    });
    navigateTo('wizard');
  };

  const handleWizardComplete = () => {
    const reportId = `rep-${Date.now()}`;
    const newReport = {
      id: reportId,
      date: new Date().toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' }),
      companyName: wizardData.companyName || 'ABC Manufacturing Ltd',
      address: wizardData.address,
      lga: wizardData.lga,
      buildingType: wizardData.buildingType,
      roofArea: wizardData.roofArea,
      roofCondition: wizardData.roofCondition,
      generatorCapacity: wizardData.generatorCapacity,
      latitude: wizardData.latitude,
      longitude: wizardData.longitude,
      extractedData: wizardData.extractedData,
      status: 'Completed'
    };

    setReports(prev => [newReport, ...prev]);
    setActiveReportId(reportId);
    navigateTo('view-report');
  };

  const deleteReport = (id, e) => {
    e.stopPropagation();
    setReports(prev => prev.filter(r => r.id !== id));
  };

  // Get active report details
  const activeReport = reports.find(r => r.id === activeReportId);

  // Password strength logic
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: 'Weak', color: 'var(--color-error-red)' };
    let strength = 0;
    if (pass.length >= 8) strength += 1;
    if (/[A-Z]/.test(pass)) strength += 1;
    if (/[0-9]/.test(pass)) strength += 1;
    
    if (strength === 3) return { score: 3, label: 'Strong', color: 'var(--color-success-green)' };
    if (strength === 2) return { score: 2, label: 'Medium', color: 'var(--color-warning-orange)' };
    return { score: 1, label: 'Weak', color: 'var(--color-error-red)' };
  };

  const strength = getPasswordStrength(resetPassword1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      
      {/* 1. NAVIGATION BAR (App Layout - Post Login) */}
      {user && currentView !== 'verify-email' && (
        <header className="header-nav no-print">
          <div className="container header-container">
            <div className="logo-container" onClick={() => navigateTo('dashboard')}>
              <Building size={24} />
              <span>SolarQuote AI</span>
            </div>
            
            <nav className="nav-links">
              <span 
                className={`nav-link ${currentView === 'dashboard' ? 'active' : ''}`}
                onClick={() => navigateTo('dashboard')}
              >
                Dashboard
              </span>
              <span 
                className={`nav-link ${currentView === 'reports' ? 'active' : ''}`}
                onClick={() => navigateTo('reports')}
              >
                Reports
              </span>
              <span 
                className={`nav-link ${currentView === 'account' ? 'active' : ''}`}
                onClick={() => navigateTo('account')}
              >
                Account
              </span>
              
              {/* Profile Avatar Dropdown */}
              <div 
                className="user-profile-menu" 
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              >
                <div className="avatar">
                  {user.firstName[0]}{user.lastName[0]}
                </div>
                <small style={{ color: 'var(--color-warm-linen)', fontWeight: '600' }} className="no-print hide-mobile">
                  {user.firstName}
                </small>

                {profileDropdownOpen && (
                  <div style={{
                    position: 'absolute',
                    top: '48px',
                    right: 0,
                    backgroundColor: 'var(--color-white)',
                    boxShadow: 'var(--shadow-medium)',
                    borderRadius: 'var(--radius-sm)',
                    width: '160px',
                    padding: '8px 0',
                    zIndex: 100,
                    display: 'flex',
                    flexDirection: 'column',
                    border: '1px solid var(--color-border)'
                  }}>
                    <span 
                      style={{ padding: '8px 16px', color: 'var(--color-off-black)', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                      onClick={() => navigateTo('account')}
                    >
                      <User size={14} /> My Profile
                    </span>
                    <span 
                      style={{ padding: '8px 16px', color: 'var(--color-error-red)', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', borderTop: '1px solid var(--color-border)' }}
                      onClick={handleLogout}
                    >
                      <LogOut size={14} /> Log Out
                    </span>
                  </div>
                )}
              </div>
            </nav>
          </div>
        </header>
      )}

      {/* 2. MAIN WORKSPACE CONTENT */}
      <main style={{ flex: 1, paddingBottom: '40px' }}>
        
        {/* ================= AUTHENTICATION SPLIT VIEW ================= */}
        {(!user || currentView === 'verify-email') && (
          <div className="auth-split-container">
            {/* Left side Pane: Hero Value Proposition */}
            <div className="auth-hero-pane">
              <h1 style={{ color: 'var(--color-ankara-gold)', fontSize: '38px', marginBottom: '16px' }}>
                Quote solar projects in 5 minutes, not 5 days
              </h1>
              <p style={{ color: 'var(--color-warm-linen)', fontSize: '18px', maxWidth: '500px' }}>
                SolarQuote AI matches electricity consumption parameters for Lagos mid-market commercial buildings into bankable ROI proposals.
              </p>
              
              <ul className="auth-hero-bullets">
                <li>
                  <CheckCircle size={20} />
                  <span><strong>Lightning Speed:</strong> Extract data from bills instantly</span>
                </li>
                <li>
                  <CheckCircle size={20} />
                  <span><strong>Yield Accuracy:</strong> Optimized solar yield coefficient ratios</span>
                </li>
                <li>
                  <CheckCircle size={20} />
                  <span><strong>Audit-Ready:</strong> Professional PDF reports ready for clients</span>
                </li>
              </ul>
            </div>

            {/* Right side Pane: Authentication Cards */}
            <div className="auth-form-pane">
              
              {/* 1.1 SIGN UP */}
              {currentView === 'signup' && (
                <div className="card auth-card">
                  <h2 style={{ marginBottom: '8px' }}>Create Your Account</h2>
                  <p style={{ fontSize: '14px', color: 'var(--color-earth-clay)', marginBottom: '24px' }}>
                    Start your 7-day free trial. No credit card required.
                  </p>

                  {authError && (
                    <div style={{ backgroundColor: 'var(--color-error-red-bg)', color: 'var(--color-error-red)', padding: '10px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <AlertCircle size={18} /> {authError}
                    </div>
                  )}

                  <form onSubmit={handleSignUp}>
                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">First Name</label>
                        <input type="text" required className="form-control" value={authFirstName} onChange={(e) => setAuthFirstName(e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Last Name</label>
                        <input type="text" required className="form-control" value={authLastName} onChange={(e) => setAuthLastName(e.target.value)} />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Email Address</label>
                      <input type="email" required className="form-control" placeholder="e.g. name@company.ng" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Password</label>
                      <div style={{ position: 'relative' }}>
                        <input 
                          type={showPassword ? 'text' : 'password'} 
                          required 
                          className="form-control" 
                          placeholder="Min 8 characters, 1 number"
                          value={authPassword} 
                          onChange={(e) => setAuthPassword(e.target.value)} 
                        />
                        <button 
                          type="button" 
                          onClick={() => setShowPassword(!showPassword)}
                          style={{ position: 'absolute', right: '12px', top: '12px', border: 'none', background: 'none', color: 'var(--color-earth-clay)', cursor: 'pointer', fontSize: '12px' }}
                        >
                          {showPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Phone Number</label>
                      <input type="tel" required className="form-control" placeholder="+234 XXX XXX XXXX" value={authPhone} onChange={(e) => setAuthPhone(e.target.value)} />
                    </div>

                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Company Name</label>
                        <input type="text" required className="form-control" value={authCompany} onChange={(e) => setAuthCompany(e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">I'm a...</label>
                        <select className="form-control" value={authType} onChange={(e) => setAuthType(e.target.value)}>
                          <option>Solar Engineer</option>
                          <option>Corporate Facility Manager</option>
                          <option>Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '8px', marginTop: '12px' }}>
                      <input type="checkbox" id="agree" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} style={{ accentColor: 'var(--color-deep-oud)', width: '16px', height: '16px' }} />
                      <label htmlFor="agree" style={{ fontSize: '13px', cursor: 'pointer', color: 'var(--color-off-black)' }}>
                        I agree to terms & privacy policy
                      </label>
                    </div>

                    <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: '20px' }}>
                      Get Started (Free)
                    </button>
                  </form>

                  <p style={{ textAlign: 'center', fontSize: '14px', marginTop: '16px', marginBlockEnd: 0 }}>
                    Already have an account?{' '}
                    <span style={{ color: 'var(--color-earth-clay)', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => navigateTo('login')}>
                      Sign In
                    </span>
                  </p>
                </div>
              )}

              {/* 1.2 EMAIL VERIFICATION */}
              {currentView === 'verify-email' && (
                <div className="card auth-card" style={{ textAlign: 'center', padding: '40px 32px' }}>
                  <CheckCircle size={64} style={{ color: 'var(--color-success-green)', margin: '0 auto 20px auto' }} />
                  <h2 style={{ marginBottom: '12px' }}>Email verified!</h2>
                  <p style={{ fontSize: '16px', color: 'var(--color-off-black)', marginBottom: '24px' }}>
                    Your account is validated and ready. Welcome to SolarQuote AI.
                  </p>
                  <button type="button" className="btn btn-primary btn-full" onClick={handleVerifyEmail}>
                    Continue to Dashboard
                  </button>
                </div>
              )}

              {/* 1.3 LOGIN */}
              {currentView === 'login' && (
                <div className="card auth-card">
                  <h2 style={{ marginBottom: '8px' }}>Welcome Back</h2>
                  <p style={{ fontSize: '14px', color: 'var(--color-earth-clay)', marginBottom: '24px' }}>
                    Sign in to manage and calculate solar quotes.
                  </p>

                  {authError && (
                    <div style={{ backgroundColor: 'var(--color-error-red-bg)', color: 'var(--color-error-red)', padding: '10px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <AlertCircle size={18} /> {authError}
                    </div>
                  )}

                  <form onSubmit={handleLogin}>
                    <div className="form-group">
                      <label className="form-label">Email Address</label>
                      <input type="email" required className="form-control" placeholder="name@company.ng" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} />
                    </div>

                    <div className="form-group" style={{ marginBottom: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <label className="form-label" style={{ margin: 0 }}>Password</label>
                        <span 
                          style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-earth-clay)', cursor: 'pointer' }}
                          onClick={() => navigateTo('forgot-password')}
                        >
                          Forgot Password?
                        </span>
                      </div>
                      <input type="password" required className="form-control" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} />
                    </div>

                    <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: '24px' }}>
                      Sign In
                    </button>
                  </form>

                  <p style={{ textAlign: 'center', fontSize: '14px', marginTop: '24px', marginBlockEnd: 0 }}>
                    Don't have an account?{' '}
                    <span style={{ color: 'var(--color-earth-clay)', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => navigateTo('signup')}>
                      Sign Up
                    </span>
                  </p>
                </div>
              )}

              {/* 1.4 FORGOT PASSWORD */}
              {currentView === 'forgot-password' && (
                <div className="card auth-card">
                  <h2 style={{ marginBottom: '8px' }}>Reset Your Password</h2>
                  <p style={{ fontSize: '14px', color: 'var(--color-earth-clay)', marginBottom: '24px' }}>
                    Enter your email below and we'll email you a recovery link.
                  </p>

                  {authSuccess && (
                    <div style={{ backgroundColor: 'var(--color-success-green-bg)', color: 'var(--color-success-green)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '14px' }}>
                      {authSuccess}
                    </div>
                  )}

                  <form onSubmit={handleForgotPassword}>
                    <div className="form-group">
                      <label className="form-label">Email Address</label>
                      <input 
                        type="email" 
                        required 
                        className="form-control" 
                        placeholder="name@company.ng"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                      />
                    </div>

                    <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: '16px' }}>
                      Send Reset Link
                    </button>
                  </form>

                  <p style={{ textAlign: 'center', fontSize: '14px', marginTop: '24px', marginBlockEnd: 0 }}>
                    Back to{' '}
                    <span style={{ color: 'var(--color-earth-clay)', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => navigateTo('login')}>
                      Sign In
                    </span>
                  </p>
                </div>
              )}

              {/* 1.5 RESET PASSWORD */}
              {currentView === 'reset-password' && (
                <div className="card auth-card">
                  <h2 style={{ marginBottom: '8px' }}>Create New Password</h2>
                  <p style={{ fontSize: '14px', color: 'var(--color-earth-clay)', marginBottom: '20px' }}>
                    Please enter and confirm your new account password.
                  </p>

                  {authSuccess && (
                    <div style={{ backgroundColor: 'var(--color-success-green-bg)', color: 'var(--color-success-green)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '14px' }}>
                      {authSuccess}
                    </div>
                  )}

                  {authError && (
                    <div style={{ backgroundColor: 'var(--color-error-red-bg)', color: 'var(--color-error-red)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '14px' }}>
                      {authError}
                    </div>
                  )}

                  <form onSubmit={handleResetPassword}>
                    <div className="form-group" style={{ marginBottom: '8px' }}>
                      <label className="form-label">New Password</label>
                      <input 
                        type="password" 
                        required 
                        className="form-control" 
                        value={resetPassword1} 
                        onChange={(e) => setResetPassword1(e.target.value)} 
                      />
                      
                      {/* Password strength visualizer */}
                      <div style={{ marginTop: '8px' }}>
                        <div style={{ height: '4px', backgroundColor: 'var(--color-border)', borderRadius: '2px', display: 'flex' }}>
                          <div style={{ 
                            height: '100%', 
                            width: `${(strength.score / 3) * 100}%`, 
                            backgroundColor: strength.color,
                            transition: 'width 0.3s ease'
                          }}></div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginTop: '4px' }}>
                          <span>Password Strength: <strong>{strength.label}</strong></span>
                        </div>
                      </div>

                      {/* Requirements check */}
                      <ul style={{ listStyle: 'none', paddingLeft: 0, marginTop: '8px', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <li style={{ color: resetPassword1.length >= 8 ? 'var(--color-success-green)' : 'var(--color-earth-clay)' }}>
                          {resetPassword1.length >= 8 ? '✓' : '○'} At least 8 characters
                        </li>
                        <li style={{ color: /[A-Z]/.test(resetPassword1) ? 'var(--color-success-green)' : 'var(--color-earth-clay)' }}>
                          {/[A-Z]/.test(resetPassword1) ? '✓' : '○'} At least one uppercase letter
                        </li>
                        <li style={{ color: /[0-9]/.test(resetPassword1) ? 'var(--color-success-green)' : 'var(--color-earth-clay)' }}>
                          {/[0-9]/.test(resetPassword1) ? '✓' : '○'} At least one number
                        </li>
                      </ul>
                    </div>

                    <div className="form-group" style={{ marginTop: '16px' }}>
                      <label className="form-label">Confirm Password</label>
                      <input 
                        type="password" 
                        required 
                        className="form-control" 
                        value={resetPassword2} 
                        onChange={(e) => setResetPassword2(e.target.value)} 
                      />
                    </div>

                    <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: '24px' }}>
                      Reset Password
                    </button>
                  </form>
                </div>
              )}

            </div>
          </div>
        )}

        {/* ================= POST-LOGIN CONTENT LAYOUT ================= */}
        {user && currentView !== 'verify-email' && (
          <div className="container" style={{ paddingBlock: '32px' }}>
            
            {/* 2.1 MAIN DASHBOARD VIEW */}
            {currentView === 'dashboard' && (
              <div>
                
                {/* Dashboard Welcome Header */}
                <div className="card" style={{ 
                  backgroundColor: 'var(--color-deep-oud)', 
                  color: 'var(--color-warm-linen)', 
                  padding: '32px', 
                  marginBottom: '32px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '24px'
                }}>
                  <div>
                    <h1 style={{ color: 'var(--color-ankara-gold)', marginBottom: '8px' }}>
                      Welcome Back, {user.firstName}!
                    </h1>
                    <p style={{ color: 'var(--color-warm-linen)', fontSize: '15px', margin: 0 }}>
                      {user.userType} | {user.company}
                    </p>
                    <p style={{ color: 'var(--color-earth-clay)', fontSize: '13px', margin: '8px 0 0 0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      ✨ You have 19 days left in your free trial
                    </p>
                  </div>
                  
                  <button className="btn btn-accent" onClick={startWizard} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Plus size={18} /> Generate New Report
                  </button>
                </div>

                <div className="grid-3" style={{ marginBottom: '32px' }}>
                  {/* Stat Card 1 */}
                  <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-earth-clay)' }}>
                        Reports Generated
                      </span>
                      <FileText size={20} style={{ color: 'var(--color-earth-clay)' }} />
                    </div>
                    <div className="stat-card-num">{reports.length}</div>
                    <small>Lifetime reports counted</small>
                  </div>

                  {/* Stat Card 2 */}
                  <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-earth-clay)' }}>
                        Average Report Time
                      </span>
                      <SlidersHorizontal size={20} style={{ color: 'var(--color-earth-clay)' }} />
                    </div>
                    <div className="stat-card-num">{reports.length > 0 ? '5 min' : '—'}</div>
                    <small>Standard processing rate</small>
                  </div>

                  {/* Stat Card 3 */}
                  <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-earth-clay)' }}>
                        Accuracy Confidence
                      </span>
                      <BarChart2 size={20} style={{ color: 'var(--color-earth-clay)' }} />
                    </div>
                    <div className="stat-card-num">{reports.length > 0 ? '95%' : '—'}</div>
                    <small>Average confidence yield ratio</small>
                  </div>
                </div>

                {/* Dashboard grid body (Table + Sidebar) */}
                <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '24px' }} className="grid-2">
                  
                  {/* Left Column: Recent Reports */}
                  <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h3>RECENT REPORTS</h3>
                      {reports.length > 5 && (
                        <span 
                          style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--color-earth-clay)', cursor: 'pointer' }}
                          onClick={() => navigateTo('reports')}
                        >
                          See More Reports →
                        </span>
                      )}
                    </div>

                    {reports.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '48px 16px' }}>
                        <FileText size={48} style={{ color: 'var(--color-border)', marginBottom: '16px' }} />
                        <h4 style={{ color: 'var(--color-earth-clay)' }}>No reports generated yet</h4>
                        <p style={{ fontSize: '14px', color: 'var(--color-earth-clay)', maxWidth: '400px', margin: '8px auto 20px auto' }}>
                          Upload electricity bills and specify facility structures to generate your first audit-ready solar ROI report.
                        </p>
                        <button className="btn btn-secondary btn-sm" onClick={startWizard}>
                          Start New Report
                        </button>
                      </div>
                    ) : (
                      <div className="table-responsive">
                        <table className="custom-table">
                          <thead>
                            <tr>
                              <th>Company Name</th>
                              <th>Date</th>
                              <th>Status</th>
                              <th>Annual Savings</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {reports.slice(0, 5).map((rep) => {
                              // Dynamically calculate net annual savings for summary row display
                              const totalCost = rep.extractedData?.reduce((sum, row) => sum + row.cost, 0) || 0;
                              const rowCount = rep.extractedData?.length || 1;
                              const annualCost = (totalCost / rowCount) * 12;
                              const annualSolar = Math.round(annualCost * 0.15); // estimation factor
                              const savings = Math.round(annualCost - annualSolar);

                              return (
                                <tr key={rep.id} style={{ cursor: 'pointer' }} onClick={() => { setActiveReportId(rep.id); navigateTo('view-report'); }}>
                                  <td style={{ fontWeight: '600' }}>{rep.companyName}</td>
                                  <td>{rep.date}</td>
                                  <td>
                                    <span className="badge badge-success">
                                      {rep.status}
                                    </span>
                                  </td>
                                  <td style={{ fontWeight: '700', color: 'var(--color-ankara-gold)' }}>
                                    ₦{savings.toLocaleString()}
                                  </td>
                                  <td onClick={(e) => e.stopPropagation()}>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                      <button className="btn btn-secondary btn-sm" style={{ padding: '0 8px', height: '28px' }} onClick={() => { setActiveReportId(rep.id); navigateTo('view-report'); }}>
                                        <Eye size={14} />
                                      </button>
                                      <button className="btn btn-secondary btn-sm" style={{ padding: '0 8px', height: '28px', color: 'var(--color-error-red)' }} onClick={(e) => deleteReport(rep.id, e)}>
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Sidebar Plan Status */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div className="card" style={{ borderTop: '4px solid var(--color-ankara-gold)' }}>
                      <h4 style={{ fontSize: '14px', color: 'var(--color-deep-oud)', marginBottom: '8px', textTransform: 'uppercase' }}>
                        Usage This Month
                      </h4>
                      <div style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>
                        {reports.length} / Unlimited
                      </div>
                      <div className="progress-bar-container" style={{ height: '6px', marginBottom: '12px' }}>
                        <div className="progress-bar-fill" style={{ width: `${Math.min(100, (reports.length / 20) * 100)}%`, backgroundColor: 'var(--color-success-green)' }}></div>
                      </div>
                      <span className="badge badge-success" style={{ marginBottom: '16px' }}>Trial Active</span>
                      
                      <button className="btn btn-primary btn-full btn-sm" onClick={() => navigateTo('account')}>
                        Upgrade Plan
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* 2.2 REPORTS LIST PAGE */}
            {currentView === 'reports' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h1>All Reports</h1>
                  <button className="btn btn-primary btn-sm" onClick={startWizard} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Plus size={16} /> New Report
                  </button>
                </div>

                {/* Filters Row */}
                <div className="card" style={{ padding: '16px', marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--color-earth-clay)' }} />
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Search by company name..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{ paddingLeft: '40px' }}
                    />
                  </div>
                  
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <select 
                      className="form-control" 
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      style={{ width: '140px' }}
                    >
                      <option>All Statuses</option>
                      <option>Completed</option>
                      <option>Generating</option>
                      <option>Failed</option>
                    </select>

                    <select 
                      className="form-control" 
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                      style={{ width: '160px' }}
                    >
                      <option>Newest First</option>
                      <option>Oldest First</option>
                      <option>Alphabetical</option>
                    </select>
                  </div>
                </div>

                {/* Reports Table/Cards list */}
                {reports.length === 0 ? (
                  <div className="card" style={{ textAlign: 'center', padding: '48px 16px' }}>
                    <FileText size={48} style={{ color: 'var(--color-border)', marginBottom: '16px' }} />
                    <h4>No reports matching your criteria</h4>
                    <p style={{ fontSize: '14px', color: 'var(--color-earth-clay)', marginTop: '8px' }}>
                      Click 'New Report' to start generating solar yield specifications.
                    </p>
                  </div>
                ) : (
                  <div className="card">
                    <div className="table-responsive">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th>Company Name</th>
                            <th>Date Generated</th>
                            <th>Status</th>
                            <th>Estimated Savings</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reports
                            .filter(rep => rep.companyName.toLowerCase().includes(searchQuery.toLowerCase()))
                            .sort((a, b) => {
                              if (sortOrder === 'Alphabetical') return a.companyName.localeCompare(b.companyName);
                              if (sortOrder === 'Oldest First') return a.id.localeCompare(b.id);
                              return b.id.localeCompare(a.id); // Newest First
                            })
                            .map((rep) => {
                              const totalCost = rep.extractedData?.reduce((sum, row) => sum + row.cost, 0) || 0;
                              const rowCount = rep.extractedData?.length || 1;
                              const annualCost = (totalCost / rowCount) * 12;
                              const annualSolar = Math.round(annualCost * 0.15);
                              const savings = Math.round(annualCost - annualSolar);

                              return (
                                <tr key={rep.id} style={{ cursor: 'pointer' }} onClick={() => { setActiveReportId(rep.id); navigateTo('view-report'); }}>
                                  <td style={{ fontWeight: '600' }}>{rep.companyName}</td>
                                  <td>{rep.date}</td>
                                  <td>
                                    <span className="badge badge-success">{rep.status}</span>
                                  </td>
                                  <td style={{ fontWeight: '700', color: 'var(--color-ankara-gold)' }}>
                                    ₦{savings.toLocaleString()}
                                  </td>
                                  <td onClick={(e) => e.stopPropagation()}>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                      <button className="btn btn-secondary btn-sm" style={{ padding: '0 8px', height: '28px' }} onClick={() => { setActiveReportId(rep.id); navigateTo('view-report'); }}>
                                        <Eye size={14} />
                                      </button>
                                      <button className="btn btn-secondary btn-sm" style={{ padding: '0 8px', height: '28px', color: 'var(--color-error-red)' }} onClick={(e) => deleteReport(rep.id, e)}>
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2.3 ACCOUNT VIEW */}
            {currentView === 'account' && (
              <div>
                <h1>Account & Settings</h1>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px', marginTop: '24px' }} className="grid-2">
                  {/* Left Column: Avatar profile details */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div className="card" style={{ textAlign: 'center', padding: '32px 16px' }}>
                      <div className="avatar" style={{ width: '80px', height: '80px', fontSize: '32px', margin: '0 auto 16px auto' }}>
                        {user.firstName[0]}{user.lastName[0]}
                      </div>
                      <h3>{user.firstName} {user.lastName}</h3>
                      <p style={{ fontSize: '14px', color: 'var(--color-earth-clay)', margin: '4px 0 16px 0' }}>
                        {user.userType}
                      </p>
                      <span className="badge badge-success" style={{ marginBottom: '24px' }}>
                        Active Trial Account
                      </span>
                      
                      <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '16px', textAlign: 'left', fontSize: '14px' }}>
                        <div style={{ marginBottom: '8px' }}><strong>Email:</strong> {user.email}</div>
                        <div><strong>Company:</strong> {user.company}</div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Billing subscription details */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    
                    {/* Subscription details */}
                    <div className="card">
                      <h3 style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '8px', marginBottom: '16px' }}>
                        SUBSCRIPTION & BILLING
                      </h3>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px', fontSize: '14px' }}>
                        <div><strong>Plan:</strong> Pro Commercial</div>
                        <div><strong>Cost:</strong> ₦50,000 / month</div>
                        <div><strong>Billing Status:</strong> Trial Mode</div>
                        <div><strong>Next Invoice Date:</strong> July 3, 2026</div>
                        <div><strong>Usage Limit:</strong> Unlimited report processing</div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <button className="btn btn-primary btn-sm">Upgrade to Enterprise</button>
                        <button className="btn btn-secondary btn-sm">Update Payment Details</button>
                      </div>
                    </div>

                    {/* Invoices list */}
                    <div className="card">
                      <h3 style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '8px', marginBottom: '16px' }}>
                        RECENT INVOICES
                      </h3>
                      <ul style={{ listStyle: 'none', paddingLeft: 0, fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <li style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>
                          <span>Jun 3, 2026 - Pro subscription renewal</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontWeight: 'bold' }}>₦50,000</span>
                            <span className="badge badge-success">Paid</span>
                          </div>
                        </li>
                        <li style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>
                          <span>May 3, 2026 - Pro subscription renewal</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontWeight: 'bold' }}>₦50,000</span>
                            <span className="badge badge-success">Paid</span>
                          </div>
                        </li>
                        <li style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>Apr 3, 2026 - Account Signup Initial</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontWeight: 'bold' }}>₦0</span>
                            <span className="badge badge-success">Free Trial</span>
                          </div>
                        </li>
                      </ul>
                    </div>

                    {/* Security and controls */}
                    <div className="card">
                      <h3 style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '8px', marginBottom: '16px' }}>
                        SECURITY & DATA SETTINGS
                      </h3>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px', marginBottom: '16px' }}>
                        <div>
                          <strong>Two-Factor Authentication (2FA)</strong>
                          <p style={{ fontSize: '12px', color: 'var(--color-earth-clay)', margin: 0 }}>
                            Add extra protection to your client files.
                          </p>
                        </div>
                        <button className="btn btn-secondary btn-sm" style={{ height: '32px' }}>
                          Enable 2FA
                        </button>
                      </div>

                      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', borderTop: '1px solid var(--color-border)', paddingTop: '16px' }}>
                        <button className="btn btn-secondary btn-sm">Export My Reports Data</button>
                        <button className="btn btn-secondary btn-sm" style={{ color: 'var(--color-error-red)', borderColor: 'var(--color-error-red)' }}>
                          Delete Account
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* ================= REPORT WIZARD SCREEN ================= */}
            {currentView === 'wizard' && (
              <div>
                <div className="wizard-header">
                  <h1>Generate New Solar ROI Report</h1>
                  
                  {/* Stepper Wizard Indicator */}
                  <div className="wizard-steps">
                    <div className={`wizard-step ${wizardStep >= 1 ? 'active' : ''} ${wizardStep > 1 ? 'completed' : ''}`}>
                      <span className="wizard-step-num">{wizardStep > 1 ? '✓' : '1'}</span>
                      <span>Upload Bills</span>
                    </div>
                    <div className={`wizard-step-line ${wizardStep > 1 ? 'active' : ''}`}></div>
                    
                    <div className={`wizard-step ${wizardStep >= 2 ? 'active' : ''} ${wizardStep > 2 ? 'completed' : ''}`}>
                      <span className="wizard-step-num">{wizardStep > 2 ? '✓' : '2'}</span>
                      <span>Preview Data</span>
                    </div>
                    <div className={`wizard-step-line ${wizardStep > 2 ? 'active' : ''}`}></div>

                    <div className={`wizard-step ${wizardStep >= 3 ? 'active' : ''} ${wizardStep > 3 ? 'completed' : ''}`}>
                      <span className="wizard-step-num">{wizardStep > 3 ? '✓' : '3'}</span>
                      <span>Facility Specs</span>
                    </div>
                    <div className={`wizard-step-line ${wizardStep > 3 ? 'active' : ''}`}></div>

                    <div className={`wizard-step ${wizardStep >= 4 ? 'active' : ''} ${wizardStep > 4 ? 'completed' : ''}`}>
                      <span className="wizard-step-num">{wizardStep > 4 ? '✓' : '4'}</span>
                      <span>Review Details</span>
                    </div>
                  </div>
                </div>

                {/* Stepper views rendering */}
                {wizardStep === 1 && (
                  <BillUploadStep 
                    wizardData={wizardData}
                    setWizardData={setWizardData}
                    onNext={() => setWizardStep(2)}
                    onCancel={() => navigateTo('dashboard')}
                  />
                )}

                {wizardStep === 2 && (
                  <BillExtractionPreview 
                    wizardData={wizardData}
                    setWizardData={setWizardData}
                    onNext={() => setWizardStep(3)}
                    onBack={() => setWizardStep(1)}
                  />
                )}

                {wizardStep === 3 && (
                  <FacilitySpecsStep 
                    wizardData={wizardData}
                    setWizardData={setWizardData}
                    onNext={() => setWizardStep(4)}
                    onBack={() => setWizardStep(2)}
                  />
                )}

                {wizardStep === 4 && (
                  <ReviewStep 
                    wizardData={wizardData}
                    onEditSection={(section) => {
                      if (section === 'bills-preview') setWizardStep(2);
                      if (section === 'facility') setWizardStep(3);
                    }}
                    onGenerate={() => setWizardStep(5)}
                    onBack={() => setWizardStep(3)}
                  />
                )}

                {wizardStep === 5 && (
                  <ProgressStep 
                    onComplete={handleWizardComplete}
                    onCancel={() => setWizardStep(4)}
                  />
                )}
              </div>
            )}

            {/* ================= REPORT DETAILS VIEW ================= */}
            {currentView === 'view-report' && activeReport && (
              <ReportView 
                wizardData={activeReport}
                onBack={() => navigateTo('dashboard')}
              />
            )}

          </div>
        )}

      </main>

      {/* 3. APPLICATION FOOTER */}
      <footer className="no-print" style={{ 
        backgroundColor: 'var(--color-deep-oud)', 
        color: 'var(--color-earth-clay)', 
        textAlign: 'center', 
        padding: '24px 16px',
        borderTop: '1px solid rgba(245,230,211,0.1)',
        fontSize: '14px'
      }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <span>© {new Date().getFullYear()} SolarQuote AI. All rights reserved.</span>
          <span style={{ display: 'flex', gap: '16px' }}>
            <a href="#" style={{ color: 'var(--color-earth-clay)' }}>Terms of Service</a>
            <a href="#" style={{ color: 'var(--color-earth-clay)' }}>Privacy Policy</a>
            <a href="#" style={{ color: 'var(--color-earth-clay)' }}>Lagos Commercial Solar Standards</a>
          </span>
        </div>
      </footer>

    </div>
  );
}
