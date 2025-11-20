// src/services/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// 🔹 Cole aqui as configs do seu projeto Firebase
const firebaseConfig = {
    apiKey: "AIzaSyB_ng-7Hx_eNGqZFPrakWZgMmv7wg6_9Lw",
    authDomain: "projeto-nosql-808da.firebaseapp.com",
    projectId: "projeto-nosql-808da",
    storageBucket: "projeto-nosql-808da.firebasestorage.app",
    messagingSenderId: "639954178318",
    appId: "1:639954178318:web:40b232829f8a311590875f",
    measurementId: "G-W8Y3J9GHQQ"
  };

const app = initializeApp(firebaseConfig);

// 🔹 ESSA LINHA É A IMPORTANTE:
export const db = getFirestore(app);
