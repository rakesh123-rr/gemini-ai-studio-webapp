import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  mapFirebaseAuthError,
  validateEmail,
  validateLoginForm,
  validateRegistrationForm,
  type LoginValidationErrors,
  type RegistrationValidationErrors,
} from '../utils/authValidation';

export type AuthPageMode = 'login' | 'register' | 'reset';

interface AuthPagesProps {
  mode: AuthPageMode;
  notice?: string | null;
  onSwitchMode: (mode: AuthPageMode) => void;
  onSuccess: () => void;
  onBackHome: () => void;
}

export function AuthPages({
  mode,
  notice,
  onSwitchMode,
  onSuccess,
  onBackHome,
}: AuthPagesProps) {
  const {
    loginCustomer,
    registerCustomer,
    loginWithGoogle,
    requestPasswordReset,
  } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loginErrors, setLoginErrors] = useState<LoginValidationErrors>({});
  const [registerErrors, setRegisterErrors] =
    useState<RegistrationValidationErrors>({});
  const [resetEmailError, setResetEmailError] = useState<string | undefined>();

  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const clearFeedback = () => {
    setServerError(null);
    setSuccessMessage(null);
    setLoginErrors({});
    setRegisterErrors({});
    setResetEmailError(undefined);
  };

  const handleModeChange = (nextMode: AuthPageMode) => {
    clearFeedback();
    setPassword('');
    setConfirmPassword('');
    onSwitchMode(nextMode);
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    const errors = validateLoginForm({ email, password });
    setLoginErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await loginCustomer({ email, password });
      setPassword('');
      onSuccess();
    } catch (err) {
      setServerError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    const errors = validateRegistrationForm({
      fullName,
      email,
      password,
      confirmPassword,
    });
    setRegisterErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await registerCustomer({ fullName, email, password });
      setPassword('');
      setConfirmPassword('');
      onSuccess();
    } catch (err) {
      setServerError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    const emailErr = validateEmail(email);
    setResetEmailError(emailErr);
    if (emailErr) return;

    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      setSuccessMessage(
        `Password reset link sent to ${email.trim()}. Check your inbox (and spam folder) to set a new password.`,
      );
    } catch (err) {
      setServerError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    setServerError(null);
    setSuccessMessage(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
      onSuccess();
    } catch (err) {
      setServerError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 bg-light-background py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-6">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-primary hover:text-light-secondary transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Spare Parts</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Customer Account Benefits */}
          <div className="lg:col-span-5 bg-light-primary text-light-on-primary rounded-lg p-7 sm:p-8 border border-light-primary-container flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[12px] text-light-secondary-container">
                SPARES OUT Customer Portal
              </span>
              <h1 className="font-display text-[28px] leading-[34px] font-bold text-balance">
                {mode === 'register'
                  ? 'Create Your Customer Account'
                  : mode === 'reset'
                    ? 'Reset Your Account Password'
                    : 'Sign In to SPARES OUT'}
              </h1>
              <p className="text-[14px] leading-[21px] text-light-on-primary-container">
                Manage your saved vehicle fitment, preferred pickup shop, and verified order history securely through Firebase Authentication.
              </p>
            </div>

            <div className="flex flex-col gap-4 pt-4 border-t border-light-primary-container text-[13px] text-light-on-primary-container">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="w-5 h-5 text-light-secondary-container shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <div className="font-semibold text-light-on-primary">
                    Firebase-Secured Credentials
                  </div>
                  <span>
                    Passwords are handled exclusively by Firebase Authentication and never stored in browser storage.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail
                  className="w-5 h-5 text-light-secondary-container shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <div className="font-semibold text-light-on-primary">
                    Verified Customer Access
                  </div>
                  <span>
                    Email verification and instant password reset links keep your account and saved profile protected.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Auth Form Card */}
          <div className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col gap-6">
            {/* Mode Switcher Tabs */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-sm bg-light-surface-container border border-light-outline-variant">
              <button
                type="button"
                onClick={() => handleModeChange('login')}
                className={`py-2.5 px-4 rounded-xs text-[13px] font-semibold transition-colors cursor-pointer ${
                  mode === 'login' || mode === 'reset'
                    ? 'bg-light-surface text-light-primary shadow-xs'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('register')}
                className={`py-2.5 px-4 rounded-xs text-[13px] font-semibold transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-light-surface text-light-primary shadow-xs'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                Create Account
              </button>
            </div>

            {notice && (
              <div
                role="status"
                className="px-4 py-3 rounded-sm bg-light-surface-container-low border border-light-outline-variant text-[13px] text-light-primary font-medium"
              >
                {notice}
              </div>
            )}

            {serverError && (
              <div
                role="alert"
                className="px-4 py-3 rounded-sm bg-light-error/10 border border-light-error/30 text-[13px] text-light-error flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="px-4 py-3 rounded-sm bg-light-surface-container border border-light-primary/25 text-[13px] text-light-primary flex items-start gap-2.5"
              >
                <CheckCircle2
                  className="w-4 h-4 text-light-secondary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{successMessage}</span>
              </div>
            )}

            {mode === 'login' && (
              <form
                onSubmit={handleLoginSubmit}
                noValidate
                className="flex flex-col gap-4"
              >
                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold text-light-on-surface">
                    Email Address
                  </span>
                  <div className="relative flex items-center">
                    <Mail
                      className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (loginErrors.email) {
                          setLoginErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      placeholder="customer@example.com"
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-sm bg-light-surface-container-low border text-[14px] text-light-on-surface focus:outline-none focus:ring-1 ${
                        loginErrors.email
                          ? 'border-light-error focus:border-light-error focus:ring-light-error'
                          : 'border-light-outline-variant focus:border-light-secondary focus:ring-light-secondary'
                      }`}
                    />
                  </div>
                  {loginErrors.email && (
                    <span className="text-[12px] text-light-error">
                      {loginErrors.email}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-light-on-surface">
                      Password
                    </span>
                    <button
                      type="button"
                      onClick={() => handleModeChange('reset')}
                      className="text-[12px] font-semibold text-light-secondary hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <Lock
                      className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (loginErrors.password) {
                          setLoginErrors((prev) => ({
                            ...prev,
                            password: undefined,
                          }));
                        }
                      }}
                      placeholder="Enter your password"
                      className={`w-full pl-10 pr-11 py-2.5 rounded-sm bg-light-surface-container-low border text-[14px] text-light-on-surface focus:outline-none focus:ring-1 ${
                        loginErrors.password
                          ? 'border-light-error focus:border-light-error focus:ring-light-error'
                          : 'border-light-outline-variant focus:border-light-secondary focus:ring-light-secondary'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {loginErrors.password && (
                    <span className="text-[12px] text-light-error">
                      {loginErrors.password}
                    </span>
                  )}
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-6 rounded-sm bg-light-secondary text-light-on-secondary text-[14px] font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer mt-1"
                >
                  {submitting ? 'Signing In...' : 'Sign In'}
                </button>
              </form>
            )}

            {mode === 'register' && (
              <form
                onSubmit={handleRegisterSubmit}
                noValidate
                className="flex flex-col gap-4"
              >
                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold text-light-on-surface">
                    Full Name
                  </span>
                  <div className="relative flex items-center">
                    <User
                      className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (registerErrors.fullName) {
                          setRegisterErrors((prev) => ({
                            ...prev,
                            fullName: undefined,
                          }));
                        }
                      }}
                      placeholder="Alex Rivera"
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-sm bg-light-surface-container-low border text-[14px] text-light-on-surface focus:outline-none focus:ring-1 ${
                        registerErrors.fullName
                          ? 'border-light-error focus:border-light-error focus:ring-light-error'
                          : 'border-light-outline-variant focus:border-light-secondary focus:ring-light-secondary'
                      }`}
                    />
                  </div>
                  {registerErrors.fullName && (
                    <span className="text-[12px] text-light-error">
                      {registerErrors.fullName}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold text-light-on-surface">
                    Email Address
                  </span>
                  <div className="relative flex items-center">
                    <Mail
                      className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (registerErrors.email) {
                          setRegisterErrors((prev) => ({
                            ...prev,
                            email: undefined,
                          }));
                        }
                      }}
                      placeholder="customer@example.com"
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-sm bg-light-surface-container-low border text-[14px] text-light-on-surface focus:outline-none focus:ring-1 ${
                        registerErrors.email
                          ? 'border-light-error focus:border-light-error focus:ring-light-error'
                          : 'border-light-outline-variant focus:border-light-secondary focus:ring-light-secondary'
                      }`}
                    />
                  </div>
                  {registerErrors.email && (
                    <span className="text-[12px] text-light-error">
                      {registerErrors.email}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold text-light-on-surface">
                    Password
                  </span>
                  <div className="relative flex items-center">
                    <Lock
                      className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (registerErrors.password) {
                          setRegisterErrors((prev) => ({
                            ...prev,
                            password: undefined,
                          }));
                        }
                      }}
                      placeholder="At least 8 characters with letters & numbers"
                      className={`w-full pl-10 pr-11 py-2.5 rounded-sm bg-light-surface-container-low border text-[14px] text-light-on-surface focus:outline-none focus:ring-1 ${
                        registerErrors.password
                          ? 'border-light-error focus:border-light-error focus:ring-light-error'
                          : 'border-light-outline-variant focus:border-light-secondary focus:ring-light-secondary'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {registerErrors.password ? (
                    <span className="text-[12px] text-light-error">
                      {registerErrors.password}
                    </span>
                  ) : (
                    <span className="text-[12px] text-light-on-surface-variant">
                      Minimum 8 characters, including at least one letter and one number.
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold text-light-on-surface">
                    Confirm Password
                  </span>
                  <div className="relative flex items-center">
                    <KeyRound
                      className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (registerErrors.confirmPassword) {
                          setRegisterErrors((prev) => ({
                            ...prev,
                            confirmPassword: undefined,
                          }));
                        }
                      }}
                      placeholder="Re-enter your password"
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-sm bg-light-surface-container-low border text-[14px] text-light-on-surface focus:outline-none focus:ring-1 ${
                        registerErrors.confirmPassword
                          ? 'border-light-error focus:border-light-error focus:ring-light-error'
                          : 'border-light-outline-variant focus:border-light-secondary focus:ring-light-secondary'
                      }`}
                    />
                  </div>
                  {registerErrors.confirmPassword && (
                    <span className="text-[12px] text-light-error">
                      {registerErrors.confirmPassword}
                    </span>
                  )}
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-6 rounded-sm bg-light-secondary text-light-on-secondary text-[14px] font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer mt-1"
                >
                  {submitting
                    ? 'Creating Account...'
                    : 'Create Account & Send Verification'}
                </button>
              </form>
            )}

            {mode === 'reset' && (
              <form
                onSubmit={handleResetSubmit}
                noValidate
                className="flex flex-col gap-4"
              >
                <p className="text-[13px] text-light-on-surface-variant">
                  Enter the email address linked to your SPARES OUT account and we will send a Firebase password reset link.
                </p>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold text-light-on-surface">
                    Email Address
                  </span>
                  <div className="relative flex items-center">
                    <Mail
                      className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (resetEmailError) setResetEmailError(undefined);
                      }}
                      placeholder="customer@example.com"
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-sm bg-light-surface-container-low border text-[14px] text-light-on-surface focus:outline-none focus:ring-1 ${
                        resetEmailError
                          ? 'border-light-error focus:border-light-error focus:ring-light-error'
                          : 'border-light-outline-variant focus:border-light-secondary focus:ring-light-secondary'
                      }`}
                    />
                  </div>
                  {resetEmailError && (
                    <span className="text-[12px] text-light-error">
                      {resetEmailError}
                    </span>
                  )}
                </label>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-3 px-6 rounded-sm bg-light-secondary text-light-on-secondary text-[14px] font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
                  >
                    {submitting ? 'Sending Link...' : 'Send Reset Link'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeChange('login')}
                    className="py-3 px-5 rounded-sm border border-light-outline-variant text-[14px] font-semibold text-light-primary hover:bg-light-surface-container cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </div>
              </form>
            )}

            {mode !== 'reset' && (
              <>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-light-outline-variant" />
                  <span className="text-[12px] text-light-on-surface-variant">
                    or continue with
                  </span>
                  <div className="flex-1 h-px bg-light-outline-variant" />
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleGoogleAuth}
                  className="w-full py-2.5 px-4 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] font-semibold text-light-on-surface hover:border-light-primary hover:bg-light-surface-container-low disabled:opacity-60 transition-colors cursor-pointer"
                >
                  Continue with Google
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
