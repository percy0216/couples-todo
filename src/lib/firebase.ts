// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAAtzy0q_QLRGia4HhUxPN3cKfqDcbNnm0",
  authDomain: "list-fe85e.firebaseapp.com",
  projectId: "list-fe85e",
  storageBucket: "list-fe85e.firebasestorage.app",
  messagingSenderId: "483635672111",
  appId: "1:483635672111:web:8c618c8185b6f79abf02da",
  measurementId: "G-HL358TL82G"
};

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)