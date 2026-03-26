// Import the functions you need from the SDKs you need
// Fixed: Corrected version numbers from 12.10.0 to 10.10.0
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.10.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.10.0/firebase-analytics.js";
import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot,
    orderBy,
    query,
    limit,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.10.0/firebase-firestore.js";
import {
    getAuth,
    signInWithPopup,
    GoogleAuthProvider,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.10.0/firebase-auth.js";

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBUA30-6ADlRFv7kgqdfKEvKtqIVKQlYAs",
    authDomain: "e-commerce-d4e08.firebaseapp.com",
    projectId: "e-commerce-d4e08",
    storageBucket: "e-commerce-d4e08.firebasestorage.app",
    messagingSenderId: "352690466549",
    appId: "1:352690466549:web:c851be2b4066b3b74bdfbc",
    measurementId: "G-908901MRF8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);


function beastToast(message, type = "info") {

    let className = "beast-toast toast-info";

    if (type === "success") className = "beast-toast toast-success";
    if (type === "error") className = "beast-toast toast-error";

    Toastify({
        text: message,
        duration: 3000,
        gravity: "top",
        position: "right",
        close: false,
        stopOnFocus: true,
        className: className,
        offset: {
            x: 20,
            y: 20
        }
    }).showToast();
}

export {
    app,
    auth,
    db,
    orderBy,
    query,
    limit,
    onSnapshot,
    initializeApp,
    getFirestore,
    getAnalytics,
    getAuth,
    onAuthStateChanged,
    signOut,
    signInWithPopup,
    GoogleAuthProvider,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    serverTimestamp,
    firebaseConfig,
    beastToast
}

