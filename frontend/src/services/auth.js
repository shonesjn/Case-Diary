import { initializeApp } from "firebase/app";
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    setPersistence,
    browserSessionPersistence,
    onAuthStateChanged
} from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore";



    


// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyAp0qiq9k7WFB8A1dl_bPCf_pnA5eN9cpU",
  authDomain: "casediary-43da1.firebaseapp.com",
  projectId: "casediary-43da1",
  storageBucket: "casediary-43da1.firebasestorage.app",
  messagingSenderId: "506938564283",
  appId: "1:506938564283:web:7fca3ff2fb5a6eae00139e"  
};
export {firebaseConfig};
// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Change from browserLocalPersistence to browserSessionPersistence
// This will keep users logged in only for the current browser session
setPersistence(auth, browserSessionPersistence)
  .then(() => console.log("Session persistence set to browser session only"))
  .catch((error) => console.error("Persistence error:", error));

// Auth state observer - export this so your router can use it
export const getCurrentUser = () => {
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    }, reject);
  });
};

// Signup Function
export const registerUser = async (username, email, password, metamaskAddress, role) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        // Store user details in Firestore
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            username,
            email,
            metamaskAddress: metamaskAddress || null,
            role,
            createdAt: new Date()
        }, { merge: true }); // Prevents overwriting existing data
        return user;
    } catch (error) {
        console.error("Signup Error:", error.message);
        throw error;
    }
};

// Login Function

export const loginUser = async (email, password) => {
    try {
        console.log("Logging in with email:", email);

        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        console.log("Login successful for:", email);
        return userCredential.user;
    } catch (error) {
        console.error("Login Error:", error.message);
        throw error;
    }
};


// Logout Function

    

 const logoutUser = async (navigate) => {
    try {
        localStorage.removeItem("walletAuth");
        localStorage.removeItem("userAddress");
        window.dispatchEvent(new Event("auth-change"));
        await signOut(auth);
        console.log("User logged out successfully");
        navigate("/login");
        return true;
    } catch (error) {
        console.error("Logout Error:", error.message);
        throw error;
    }
};


export {logoutUser};




// Force logout - can be called on app initialization if you want to ensure users start at login
export const forceLogout = async () => {
    localStorage.removeItem("walletAuth");
    localStorage.removeItem("userAddress");
    window.dispatchEvent(new Event("auth-change"));
    return await signOut(auth);
};

export { auth, db };
