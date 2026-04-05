import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc,
  onSnapshot 
} from "firebase/firestore";
import { createContext, useEffect, useState } from "react";
import { auth, provider } from "../../firebase.config";

const AuthContext = createContext(null);
const db = getFirestore();

const AuthProvider = ({ children }) => {
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // Use onSnapshot for REAL-TIME role updates 
        // (If an admin promotes you, your dashboard updates instantly without refresh!)
        const userRef = doc(db, "users", currentUser.email);
        
        const unSubDoc = onSnapshot(userRef, (docSnap) => {
          if (docSnap.exists()) {
            const dbUser = docSnap.data();
            setUser({ ...currentUser, ...dbUser });
          } else {
            // Fallback: If user doc doesn't exist, they are a student
            setUser({ ...currentUser, role: 'student' });
          }
          setIsUserLoading(false);
        }, (error) => {
          console.error("Firestore Listen Error:", error);
          setUser(currentUser);
          setIsUserLoading(false);
        });

        return () => unSubDoc();
      } else {
        setUser(null);
        setIsUserLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const userSignup = (email, password) => {
    setIsUserLoading(true);
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const userLogin = (email, password) => {
    setIsUserLoading(true);
    return signInWithEmailAndPassword(auth, email, password);
  };

  const loginWithGoogle = () => {
    setIsUserLoading(true);
    return signInWithPopup(auth, provider);
  };

  const updateUserProfile = (name, photo) => {
    return updateProfile(auth.currentUser, {
      displayName: name,
      photoURL: photo,
    });
  };

  const userLogout = () => {
    setIsUserLoading(true);
    return signOut(auth);
  };

  const authInfo = {
    user,
    setUser,
    isUserLoading,
    userSignup,
    userLogin,
    userLogout,
    loginWithGoogle,
    updateUserProfile,
  };

  return <AuthContext.Provider value={authInfo}>{children}</AuthContext.Provider>;
};

export { AuthContext, AuthProvider };