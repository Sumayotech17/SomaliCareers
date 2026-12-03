import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  AccountType,
  City,
  CompanyProfile,
  NotificationItem,
  SavedJob,
  UserAccount,
  UserPrivateContact,
} from '../types';
import {
  createUserProfile,
  seedStarterJobsIfEmpty,
  subscribeNotifications,
  subscribeSavedJobs,
} from '../lib/marketplaceService';

const ADMIN_EMAIL = 'sumayoh179@gmail.com';

interface AuthContextValue {
  firebaseUser: User | null;
  authReady: boolean;
  userAccount: UserAccount | null;
  privateContact: UserPrivateContact | null;
  companyProfile: CompanyProfile | null;
  isAdmin: boolean;
  needsOnboarding: boolean;
  savedJobs: SavedJob[];
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  completeOnboarding: (params: {
    displayName: string;
    accountType: AccountType;
    city: City;
    phone?: string;
    whatsapp?: string;
    headline?: string;
    companyName?: string;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userAccount, setUserAccount] = useState<UserAccount | null>(null);
  const [privateContact, setPrivateContact] =
    useState<UserPrivateContact | null>(null);
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile | null>(
    null
  );
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [profileChecked, setProfileChecked] = useState(false);
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setUserAccount(null);
        setPrivateContact(null);
        setCompanyProfile(null);
        setIsAdminDoc(false);
        setSavedJobs([]);
        setNotifications([]);
        setProfileChecked(true);
      } else {
        setProfileChecked(false);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!firebaseUser) return;
    const uid = firebaseUser.uid;

    const unsubUser = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        setUserAccount(snap.exists() ? (snap.data() as UserAccount) : null);
        setProfileChecked(true);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      }
    );

    const unsubContact = onSnapshot(
      doc(db, 'users', uid, 'private', 'contact'),
      (snap) => {
        setPrivateContact(
          snap.exists() ? (snap.data() as UserPrivateContact) : null
        );
      },
      (error) => {
        handleFirestoreError(
          error,
          OperationType.GET,
          `users/${uid}/private/contact`
        );
      }
    );

    const unsubCompany = onSnapshot(
      doc(db, 'companies', uid),
      (snap) => {
        setCompanyProfile(
          snap.exists() ? (snap.data() as CompanyProfile) : null
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `companies/${uid}`);
      }
    );

    const unsubSaved = subscribeSavedJobs(uid, setSavedJobs);
    const unsubNotifs = subscribeNotifications(uid, setNotifications);

    getDoc(doc(db, 'admins', uid))
      .then((snap) => setIsAdminDoc(snap.exists()))
      .catch(() => setIsAdminDoc(false));

    return () => {
      unsubUser();
      unsubContact();
      unsubCompany();
      unsubSaved();
      unsubNotifs();
    };
  }, [firebaseUser]);

  const isAdmin = useMemo(() => {
    if (!firebaseUser) return false;
    const verifiedEmailMatch =
      firebaseUser.emailVerified &&
      firebaseUser.email?.toLowerCase() === ADMIN_EMAIL;
    return Boolean(verifiedEmailMatch || isAdminDoc);
  }, [firebaseUser, isAdminDoc]);

  useEffect(() => {
    if (isAdmin && firebaseUser) {
      void seedStarterJobsIfEmpty(firebaseUser.uid);
    }
  }, [isAdmin, firebaseUser]);

  const needsOnboarding = Boolean(
    authReady && firebaseUser && profileChecked && !userAccount
  );

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const completeOnboarding = async (params: {
    displayName: string;
    accountType: AccountType;
    city: City;
    phone?: string;
    whatsapp?: string;
    headline?: string;
    companyName?: string;
  }) => {
    if (!firebaseUser) throw new Error('Not authenticated.');
    await createUserProfile({
      uid: firebaseUser.uid,
      email: firebaseUser.email || '',
      ...params,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        authReady,
        userAccount,
        privateContact,
        companyProfile,
        isAdmin,
        needsOnboarding,
        savedJobs,
        notifications,
        unreadNotificationsCount,
        signInWithGoogle,
        logout,
        completeOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
