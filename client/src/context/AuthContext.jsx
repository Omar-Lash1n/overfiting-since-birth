/**
 * AuthContext
 * -------------
 * Manages Firebase Client Auth state + Firestore profile data.
 *
 * Provides:
 *  - currentUser   → Firebase Auth user object (or null)
 *  - userProfile   → Firestore user document  (or null)
 *  - loading       → true while auth state is resolving
 *  - signup        → creates Firebase Auth account
 *  - login         → signs in with email + password
 *  - logout        → signs out
 *  - registerProfile → POSTs profile data to our backend
 */

import { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  setPersistence,
  browserSessionPersistence
} from "firebase/auth";
import { auth } from "../config/firebase.config";
import api from "../services/api";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // ── Firebase Auth listener ───────────────────────────────────────
  useEffect(() => {
    // 1. Force session persistence only
    setPersistence(auth, browserSessionPersistence).catch(console.error);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (user) {
        try {
          const res = await api.get("/auth/profile");
          setUserProfile(res.data.data);
        } catch {
          // Profile doesn't exist yet (user just signed up but hasn't
          // called /register), or token issue — that's OK.
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // ── Actions ──────────────────────────────────────────────────────
  const signup = (email, password) =>
    createUserWithEmailAndPassword(auth, email, password);

  const login = (email, password) =>
    signInWithEmailAndPassword(auth, email, password);

  const logout = () => {
    setUserProfile(null);
    return signOut(auth);
  };

  /**
   * registerProfile — called right after signup() succeeds.
   * Creates the Firestore user document via the backend.
   */
  const registerProfile = async ({ fullName, employeeId, role }) => {
    const res = await api.post("/auth/register", {
      fullName,
      employeeId,
      role,
    });
    setUserProfile(res.data.data);
    return res.data;
  };

  /**
   * refreshProfile — re-fetches the user profile from the backend.
   * Useful after admin approves the account.
   */
  const refreshProfile = async () => {
    try {
      const res = await api.get("/auth/profile");
      setUserProfile(res.data.data);
      return res.data.data;
    } catch {
      setUserProfile(null);
      return null;
    }
  };

  const value = {
    currentUser,
    userProfile,
    loading,
    signup,
    login,
    logout,
    registerProfile,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
