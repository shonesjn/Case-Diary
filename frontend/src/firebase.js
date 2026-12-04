import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyAp0qiq9k7WFB8A1dl_bPCf_pnA5eN9cpU",

  authDomain: "casediary-43da1.firebaseapp.com",

  projectId: "casediary-43da1",

  storageBucket: "casediary-43da1.firebasestorage.app",

  messagingSenderId: "506938564283",

  appId: "1:506938564283:web:7fca3ff2fb5a6eae00139e"

};

// 🔥 Initialize Firebase
const app = initializeApp(firebaseConfig);

// 🔑 Export Authentication & Firestore Database
export const auth = getAuth(app);
export const db = getFirestore(app);
