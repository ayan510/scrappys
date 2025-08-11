import { useEffect } from "react";
import { initializeApp } from "firebase/app";
import { GoogleAuthProvider, getAuth, onAuthStateChanged, onIdTokenChanged, signInWithPopup, signOut } from "firebase/auth";
import { getDatabase, ref, set } from "firebase/database";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCWHo1yGCDcmgnTfWeA3QXsEVjeZSciSmw",
  authDomain: "products-c7f63.firebaseapp.com",
  databaseURL: "https://products-c7f63-default-rtdb.firebaseio.com",
  projectId: "products-c7f63",
  storageBucket: "products-c7f63.firebasestorage.app",
  messagingSenderId: "215188748992",
  appId: "1:215188748992:web:7df9af81ffd905092f4b25",
  measurementId: "G-MZ84DGJEBM"
};

export const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);

/* Below part is only for authentication */
export const auth = getAuth();

// Initialize admin in Firebase if not exists
export const initializeAdmin = async (adminEmail) => {
  try {
    const formattedEmail = adminEmail.replace('.', '_');
    const adminRef = ref(db, `admins/${formattedEmail}`);

    // Set the admin value directly
    await set(adminRef, true);
    console.log('Admin initialized:', adminEmail);
  } catch (error) {
    console.error('Error initializing admin:', error);
  }
};

export function FBInitialSetup(setUser) {
  useEffect(() => {
    console.log('Setting up Firebase auth listeners');
    const unsubscribeAuthState = onAuthStateChanged(auth, (user) => {
      console.log('Auth state changed:', user ? user.email : 'No user');
      setUser(user);
    });

    const unsubscribeIdToken = onIdTokenChanged(auth, (user) => {
      console.log('ID token changed:', user ? user.email : 'No user');
      setUser(user);
    });

    // Check if we already have a user
    const currentUser = auth.currentUser;
    if (currentUser) {
      console.log('Found existing user:', currentUser.email);
      setUser(currentUser);
    }

    return () => {
      unsubscribeAuthState();
      unsubscribeIdToken();
    };
  }, [setUser]);
}

export function doLogout() {
  if (!window.confirm('Confirm Logout?')) return
  signOut(auth).then(() => {
    window.location.reload()
  }).catch((error) => {
    console.error(error);
  });
}

export function doLogin() {
  const provider = new GoogleAuthProvider();
  return signInWithPopup(auth, provider)
    .then((result) => {
      // The signed-in user info.
      const user = result.user;
      console.log('Successfully logged in:', user);
      window.location.reload(); // Reload to update UI
      return user;
    }).catch((error) => {
      console.error('Login error:', error);
      alert('Login failed: ' + error.message);
    });
}