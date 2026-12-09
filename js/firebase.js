// ========================================
// FIREBASE - PORTFÓLIO MATHEUS
// ========================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// ========================================
// CONFIGURAÇÃO
// ========================================

const firebaseConfig = {
    apiKey: "AIzaSyAiF93R_qYT61ItW1oihcVrse0F10EjFhQ",
    authDomain: "portfolio-matheus-8542d.firebaseapp.com",
    projectId: "portfolio-matheus-8542d",
    storageBucket: "portfolio-matheus-8542d.firebasestorage.app",
    messagingSenderId: "699062998143",
    appId: "1:699062998143:web:788189f80c6868adbe9b4a"
};

// ========================================
// INICIALIZAÇÃO
// ========================================

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

// ========================================
// EXPORTAÇÕES
// ========================================

export { app, db };