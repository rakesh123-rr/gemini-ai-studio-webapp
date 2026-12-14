import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Car,
  CheckCircle2,
  KeyRound,
  LogOut,
  Mail,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  FILTER_BRANDS,
  FILTER_MODELS,
  FILTER_YEARS,
  LOCAL_SHOPS,
} from '../data/catalog';
import { OrderRecord, SavedVehicle, VehicleType } from '../types';
import {
  mapFirebaseAuthError,
  validateProfileForm,
  type ProfileValidationErrors,
} from '../utils/authValidation';

interface CustomerProfileViewProps {
  savedVehicle: SavedVehicle | null;
  orders: OrderRecord[];
  selectedShopId: string;
  onBackHome: () => void;
  onSaveVehicle: (vehicle: SavedVehicle) => void;
  onClearVehicle: () => void;
  onApplyVehicleFilter: (vehicle: SavedVehicle) => void;
  onSelectShopId: (shopId: string) => void;
  onLoggedOut: () => void;
}

export function CustomerProfileView({
  savedVehicle,
  orders,
  selectedShopId,
  onBackHome,
  onSaveVehicle,
  onClearVehicle,
  onApplyVehicleFilter,
  onSelectShopId,
  onLoggedOut,
}: CustomerProfileViewProps) {
  const {
    user,
    profile,
    profileLoading,
    resendVerificationEmail,
    refreshAuthUser,
    requestPasswordReset,
    updateCustomerProfile,
    logoutCustomer,
  } = useAuth();

  const [fullName, setFullName] = useState(
    profile?.fullName || user?.displayName || '',
  );
  const [phone, setPhone] = useState(profile?.phone || '');
  const [preferredShop, setPreferredShop] = useState(
    profile?.preferredShopId || selectedShopId,
  );
  const [profileErrors, setProfileErrors] = useState<ProfileValidationErrors>(
    {},
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [checkingVerification, setCheckingVerification] = useState(false);
  const [sendingEmailAction, setSendingEmailAction] = useState(false);

  // Garage form state
  const [vehicleType, setVehicleType] = useState<VehicleType>(
    savedVehicle?.vehicleType ?? 'Cars',
  );
  const [brand, setBrand] = useState(savedVehicle?.brand ?? 'Honda');
  const [model, setModel] = useState(savedVehicle?.model ?? 'Civic');
  const [year, setYear] = useState(savedVehicle?.year ?? '2024');

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setPhone(profile.phone);
      setPreferredShop(profile.preferredShopId || selectedShopId);
    }
  }, [profile, selectedShopId]);

  if (!user) return null;

  const displayName =
    profile?.fullName || user.displayName || user.email || 'Customer';

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setErrorMessage(null);

    const errors = validateProfileForm({
      fullName,
      phone,
      preferredShopId: preferredShop,
    });
    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingProfile(true);
    try {
      const result = await updateCustomerProfile({
        fullName,
        phone,
        preferredShopId: preferredShop,
      });
      onSelectShopId(preferredShop);
      setStatusMessage(
        result.syncedToCloud
          ? 'Profile updated and saved to your SPARES OUT account.'
          : 'Display name updated. Verify your email address to sync phone and shop preferences to cloud storage.',
      );
    } catch (err) {
      setErrorMessage(mapFirebaseAuthError(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResendVerification = async () => {
    setStatusMessage(null);
    setErrorMessage(null);
    setSendingEmailAction(true);
    try {
      await resendVerificationEmail();
      setStatusMessage(
        `Verification email sent to ${user.email}. Click the link in your inbox, then refresh verification status.`,
      );
    } catch (err) {
      setErrorMessage(mapFirebaseAuthError(err));
    } finally {
      setSendingEmailAction(false);
    }
  };

  const handleRefreshVerification = async () => {
    setStatusMessage(null);
    setErrorMessage(null);
    setCheckingVerification(true);
    try {
      const verified = await refreshAuthUser();
      setStatusMessage(
        verified
          ? 'Email verified! Your SPARES OUT profile is now synced.'
          : 'Email is still unverified. Open the link from your inbox and try again.',
      );
    } catch (err) {
      setErrorMessage(mapFirebaseAuthError(err));
    } finally {
      setCheckingVerification(false);
    }
  };

  const handleSendPasswordReset = async () => {
    if (!user.email) return;
    setStatusMessage(null);
    setErrorMessage(null);
    setSendingEmailAction(true);
    try {
      await requestPasswordReset(user.email);
      setStatusMessage(
        `Password reset email sent to ${user.email}. Follow the link in your inbox to set a new password.`,
      );
    } catch (err) {
      setErrorMessage(mapFirebaseAuthError(err));
    } finally {
      setSendingEmailAction(false);
    }
  };

  const handleLogout = async () => {
    await logoutCustomer();
    onLoggedOut();
  };

  const handleGarageSave = (e: FormEvent) => {
    e.preventDefault();
    onSaveVehicle({ vehicleType, brand, model, year });
    setStatusMessage(`Saved ${year} ${brand} ${model} to your garage.`);
  };

  return (
    <main className="flex-1 bg-light-background py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-primary hover:text-light-secondary transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Spare Parts</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Account Summary Banner */}
        <section className="bg-light-primary text-light-on-primary rounded-lg p-6 sm:p-8 border border-light-primary-container flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[12px] text-light-secondary-container">
              Customer Profile
            </span>
            <h1 className="font-display text-[28px] leading-[34px] font-bold">
              {displayName}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-light-on-primary-container">
              <span className="font-mono">{user.email}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-light-on-primary">
                {user.emailVerified
                  ? 'Email Verified'
                  : 'Email Verification Pending'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[12px] font-mono text-light-on-primary-container">
            <ShieldCheck
              className="w-5 h-5 text-light-secondary-container shrink-0"
              aria-hidden="true"
            />
            <span>Protected Account</span>
          </div>
        </section>

        {/* Email Verification Callout */}
        {!user.emailVerified && (
          <section
            role="status"
            className="bg-light-surface border border-light-secondary/40 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <Mail
                className="w-5 h-5 text-light-secondary shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-0.5">
                <h2 className="text-[15px] font-semibold text-light-on-surface">
                  Verify your email address
                </h2>
                <p className="text-[13px] text-light-on-surface-variant">
                  We sent a verification link to <strong>{user.email}</strong>. Verify your email to enable cloud profile synchronization.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={sendingEmailAction}
                onClick={handleResendVerification}
                className="px-3.5 py-2 rounded-sm bg-light-secondary text-light-on-secondary text-[12px] font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                Resend Verification Email
              </button>
              <button
                type="button"
                disabled={checkingVerification}
                onClick={handleRefreshVerification}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-light-outline-variant bg-light-surface text-[12px] font-semibold text-light-primary hover:bg-light-surface-container cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {checkingVerification ? 'Checking...' : 'Refresh Status'}
                </span>
              </button>
            </div>
          </section>
        )}

        {statusMessage && (
          <div
            role="status"
            className="px-4 py-3 rounded-sm bg-light-surface border border-light-primary/25 text-[13px] text-light-primary flex items-center gap-2.5"
          >
            <CheckCircle2
              className="w-4 h-4 text-light-secondary shrink-0"
              aria-hidden="true"
            />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="px-4 py-3 rounded-sm bg-light-error/10 border border-light-error/30 text-[13px] text-light-error flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Account Details & Security */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <section className="bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-[20px] font-semibold text-light-on-surface">
                  Account Details
                </h2>
                {profileLoading && (
                  <span className="text-[12px] text-light-on-surface-variant">
                    Syncing...
                  </span>
                )}
              </div>

              <form
                onSubmit={handleSaveProfile}
                noValidate
                className="flex flex-col gap-4"
              >
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-light-on-surface-variant">
                    Full Name
                  </span>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant text-[14px] text-light-on-surface focus:border-light-secondary focus:outline-none"
                  />
                  {profileErrors.fullName && (
                    <span className="text-[12px] text-light-error">
                      {profileErrors.fullName}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-light-on-surface-variant">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={user.email || ''}
                    disabled
                    className="w-full px-3 py-2.5 rounded-sm bg-light-surface-container border border-light-outline-variant text-[14px] text-light-on-surface-variant cursor-not-allowed"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-light-on-surface-variant">
                    Phone Number (Optional)
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (510) 555-0199"
                    className="w-full px-3 py-2.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant text-[14px] text-light-on-surface focus:border-light-secondary focus:outline-none"
                  />
                  {profileErrors.phone && (
                    <span className="text-[12px] text-light-error">
                      {profileErrors.phone}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-light-on-surface-variant">
                    Preferred Local Pickup Shop
                  </span>
                  <select
                    value={preferredShop}
                    onChange={(e) => setPreferredShop(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant text-[14px] text-light-on-surface focus:border-light-secondary focus:outline-none"
                  >
                    {LOCAL_SHOPS.map((shop) => (
                      <option key={shop.id} value={shop.id}>
                        {shop.name} ({shop.distance})
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="py-2.5 px-5 rounded-sm bg-light-secondary text-light-on-secondary text-[14px] font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer self-start"
                >
                  {savingProfile ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </form>
            </section>

            {/* Security & Password Reset */}
            <section className="bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <KeyRound
                  className="w-5 h-5 text-light-secondary"
                  aria-hidden="true"
                />
                <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
                  Account Security
                </h2>
              </div>
              <p className="text-[13px] text-light-on-surface-variant">
                Need to update your password? Send a secure Firebase password reset link to <strong>{user.email}</strong>.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={sendingEmailAction || !user.email}
                  onClick={handleSendPasswordReset}
                  className="px-4 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-[13px] font-semibold text-light-primary hover:border-light-primary disabled:opacity-60 cursor-pointer"
                >
                  Send Password Reset Email
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-sm text-[13px] font-semibold text-light-error hover:underline cursor-pointer"
                >
                  Sign Out of Account
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Saved Vehicle Garage & Recent Orders */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <section className="bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Car
                    className="w-5 h-5 text-light-secondary"
                    aria-hidden="true"
                  />
                  <h2 className="font-headline text-[20px] font-semibold text-light-on-surface">
                    My Vehicle Garage
                  </h2>
                </div>
                {savedVehicle && (
                  <button
                    type="button"
                    onClick={onClearVehicle}
                    className="text-[12px] font-semibold text-light-secondary hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>

              <form
                onSubmit={handleGarageSave}
                className="flex flex-col gap-3 bg-light-surface-container-low border border-light-outline-variant rounded p-4"
              >
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-medium text-light-on-surface-variant">
                      Vehicle Type
                    </span>
                    <select
                      value={vehicleType}
                      onChange={(e) =>
                        setVehicleType(e.target.value as VehicleType)
                      }
                      className="w-full px-2.5 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] text-light-on-surface"
                    >
                      <option value="Cars">Cars</option>
                      <option value="Bikes">Bikes</option>
                      <option value="Scooters">Scooters</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-medium text-light-on-surface-variant">
                      Brand
                    </span>
                    <select
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] text-light-on-surface"
                    >
                      {FILTER_BRANDS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-medium text-light-on-surface-variant">
                      Model
                    </span>
                    <select
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] text-light-on-surface"
                    >
                      {FILTER_MODELS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-medium text-light-on-surface-variant">
                      Year
                    </span>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-sm bg-light-surface border border-light-outline-variant font-mono text-[13px] text-light-on-surface tabular-nums"
                    >
                      {FILTER_YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="submit"
                    className="py-2.5 rounded-sm bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
                  >
                    Save Vehicle
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const v = { vehicleType, brand, model, year };
                      onSaveVehicle(v);
                      onApplyVehicleFilter(v);
                    }}
                    className="py-2.5 rounded-sm bg-light-secondary text-light-on-secondary text-[13px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Find Compatible Parts
                  </button>
                </div>
              </form>
            </section>

            <section className="bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3">
              <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
                Recent Orders ({orders.length})
              </h2>
              {orders.length === 0 ? (
                <p className="text-[13px] text-light-on-surface-variant">
                  No orders placed yet. Items checked out from your cart will appear here.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {orders.map((order) => (
                    <div
                      key={order.orderNumber}
                      className="border border-light-outline-variant rounded p-3.5 flex flex-col gap-1.5 bg-light-surface-container-low"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-bold text-light-primary tabular-nums">
                          <PackageCheck
                            className="w-4 h-4 text-light-secondary"
                            aria-hidden="true"
                          />
                          #{order.orderNumber}
                        </span>
                        <span className="font-mono text-[13px] font-bold text-light-on-surface tabular-nums">
                          ${order.total.toFixed(2)}
                        </span>
                      </div>
                      <span className="text-[12px] text-light-on-surface-variant">
                        {order.fulfillmentMethod === 'pickup'
                          ? `Pickup at ${order.pickupShopName}`
                          : `Courier to ${order.shippingAddress}`}
                      </span>
                      <span className="text-[12px] text-light-on-surface">
                        {order.items
                          .map((i) => `${i.quantity}× ${i.name}`)
                          .join(', ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
