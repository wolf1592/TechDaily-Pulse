import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDummyKey_Please_Check_Firebase_Console",
  authDomain: "studio-9819734840-abae4.firebaseapp.com",
  projectId: "studio-9819734840-abae4",
  storageBucket: "studio-9819734840-abae4.appspot.com",
  messagingSenderId: "9819734840",
  appId: "1:9819734840:web:abae4"
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
