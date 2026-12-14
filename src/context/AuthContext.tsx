import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  FULL_NAME_MAX_LENGTH,
  PHONE_MAX_LENGTH,
  SHOP_ID_PATTERN,
} from '../utils/authValidation';

export interface CustomerProfileData {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  preferredShopId: string;
}

interface AuthContextValue {
  user: User | null;
  profile: CustomerProfileData | null;
  authReady: boolean;
  profileLoading: boolean;
  registerCustomer: (input: {
    fullName: string;
    email: string;
    password: string;
  }) => Promise<void>;
  loginCustomer: (input: { email: string; password: string }) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshAuthUser: () => Promise<boolean>;
  requestPasswordReset: (email: string) => Promise<void>;
  updateCustomerProfile: (input: {
    fullName: string;
    phone: string;
    preferredShopId: string;
  }) => Promise<{ syncedToCloud: boolean }>;
  logoutCustomer: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function buildFallbackProfile(user: User): CustomerProfileData {
  return {
    uid: user.uid,
    fullName:
      user.displayName?.trim() ||
      user.email?.split('@')[0] ||
      'SPARES OUT Customer',
    email: user.email || '',
    phone: '',
    preferredShopId: 'apex-auto',
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<CustomerProfileData | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);

  const loadOrSyncCustomerProfile = useCallback(async (firebaseUser: User) => {
    setProfileLoading(true);
    const path = `customers/${firebaseUser.uid}`;
    const docRef = doc(db, 'customers', firebaseUser.uid);

    try {
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        setProfile({
          uid: firebaseUser.uid,
          fullName:
            typeof data.fullName === 'string' && data.fullName.trim()
              ? data.fullName
              : buildFallbackProfile(firebaseUser).fullName,
          email:
            typeof data.email === 'string' && data.email
              ? data.email
              : firebaseUser.email || '',
          phone: typeof data.phone === 'string' ? data.phone : '',
          preferredShopId:
            typeof data.preferredShopId === 'string' && data.preferredShopId
              ? data.preferredShopId
              : 'apex-auto',
        });
        return;
      }

      const fallback = buildFallbackProfile(firebaseUser);
      setProfile(fallback);

      // Only write initial Firestore profile once the user's email is verified
      if (firebaseUser.emailVerified && firebaseUser.email) {
        const safeName = fallback.fullName.slice(0, FULL_NAME_MAX_LENGTH);
        try {
          await setDoc(docRef, {
            uid: firebaseUser.uid,
            fullName: safeName.length >= 2 ? safeName : 'SPARES OUT Customer',
            email: firebaseUser.email,
            phone: '',
            preferredShopId: 'apex-auto',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (writeError) {
          handleFirestoreError(writeError, OperationType.CREATE, path);
        }
      }
    } catch (readError) {
      // Surface permission issues via required structured handler; keep fallback profile for UI
      try {
        handleFirestoreError(readError, OperationType.GET, path);
      } catch {
        setProfile(buildFallbackProfile(firebaseUser));
      }
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (firebaseUser) {
        void loadOrSyncCustomerProfile(firebaseUser);
      } else {
        setProfile(null);
      }
    });

    return unsubscribe;
  }, [loadOrSyncCustomerProfile]);

  const registerCustomer = useCallback(
    async ({
      fullName,
      email,
      password,
    }: {
      fullName: string;
      email: string;
      password: string;
    }) => {
      const trimmedName = fullName.trim().slice(0, FULL_NAME_MAX_LENGTH);
      const trimmedEmail = email.trim();

      const credential = await createUserWithEmailAndPassword(
        auth,
        trimmedEmail,
        password,
      );
      await updateProfile(credential.user, { displayName: trimmedName });
      await sendEmailVerification(credential.user);
      await reload(credential.user);

      setUser(auth.currentUser);
      setProfile({
        uid: credential.user.uid,
        fullName: trimmedName,
        email: credential.user.email || trimmedEmail,
        phone: '',
        preferredShopId: 'apex-auto',
      });
    },
    [],
  );

  const loginCustomer = useCallback(
    async ({ email, password }: { email: string; password: string }) => {
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      setUser(credential.user);
      await loadOrSyncCustomerProfile(credential.user);
    },
    [loadOrSyncCustomerProfile],
  );

  const loginWithGoogle = useCallback(async () => {
    const credential = await signInWithPopup(auth, googleProvider);
    setUser(credential.user);
    await loadOrSyncCustomerProfile(credential.user);
  }, [loadOrSyncCustomerProfile]);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) {
      throw new Error('You must be signed in to resend a verification email.');
    }
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshAuthUser = useCallback(async () => {
    if (!auth.currentUser) return false;
    await reload(auth.currentUser);
    const refreshed = auth.currentUser;
    // Clone reference update so React re-renders with updated emailVerified
    setUser(refreshed ? ({ ...refreshed } as User) : null);
    if (refreshed) {
      await loadOrSyncCustomerProfile(refreshed);
      return refreshed.emailVerified;
    }
    return false;
  }, [loadOrSyncCustomerProfile]);

  const requestPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const updateCustomerProfile = useCallback(
    async ({
      fullName,
      phone,
      preferredShopId,
    }: {
      fullName: string;
      phone: string;
      preferredShopId: string;
    }): Promise<{ syncedToCloud: boolean }> => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('You must be signed in to update your profile.');
      }

      const trimmedName = fullName.trim().slice(0, FULL_NAME_MAX_LENGTH);
      const trimmedPhone = phone.trim().slice(0, PHONE_MAX_LENGTH);
      const safeShopId = SHOP_ID_PATTERN.test(preferredShopId.trim())
        ? preferredShopId.trim().slice(0, 64)
        : 'apex-auto';

      await updateProfile(currentUser, { displayName: trimmedName });
      await reload(currentUser);

      const nextProfile: CustomerProfileData = {
        uid: currentUser.uid,
        fullName: trimmedName,
        email: currentUser.email || '',
        phone: trimmedPhone,
        preferredShopId: safeShopId,
      };
      setProfile(nextProfile);
      setUser(auth.currentUser ? ({ ...auth.currentUser } as User) : null);

      if (!currentUser.emailVerified || !currentUser.email) {
        return { syncedToCloud: false };
      }

      const path = `customers/${currentUser.uid}`;
      const docRef = doc(db, 'customers', currentUser.uid);

      try {
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          await updateDoc(docRef, {
            fullName: trimmedName,
            phone: trimmedPhone,
            preferredShopId: safeShopId,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(docRef, {
            uid: currentUser.uid,
            fullName: trimmedName,
            email: currentUser.email,
            phone: trimmedPhone,
            preferredShopId: safeShopId,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        return { syncedToCloud: true };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [],
  );

  const logoutCustomer = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setProfile(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      authReady,
      profileLoading,
      registerCustomer,
      loginCustomer,
      loginWithGoogle,
      resendVerificationEmail,
      refreshAuthUser,
      requestPasswordReset,
      updateCustomerProfile,
      logoutCustomer,
    }),
    [
      user,
      profile,
      authReady,
      profileLoading,
      registerCustomer,
      loginCustomer,
      loginWithGoogle,
      resendVerificationEmail,
      refreshAuthUser,
      requestPasswordReset,
      updateCustomerProfile,
      logoutCustomer,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return ctx;
}
