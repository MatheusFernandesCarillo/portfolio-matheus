// ========================================
// PORTFÓLIO MATHEUS - MAIN.JS
// ========================================

import { db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// ========================================
// FORMULÁRIO DE CONTATO
// ========================================

const contactForm = document.getElementById("contact-form");
const feedback = document.getElementById("contact-feedback");
const submitButton = contactForm.querySelector('button[type="submit"]');

contactForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
    }

    const formData = new FormData(contactForm);

    const name = formData.get("name").trim();
    const email = formData.get("email").trim();
    const phone = formData.get("phone").trim();
    const service = formData.get("service");
    const message = formData.get("message").trim();

    if (name.length < 2 || message.length < 5) {
        feedback.textContent = "Confira os dados preenchidos.";
        feedback.style.color = "#ff7777";
        return;
    }

    submitButton.disabled = true;
    submitButton.innerHTML = "Enviando solicitação...";

    feedback.textContent = "";

    try {

        await addDoc(collection(db, "solicitacoes"), {
            name,
            email,
            phone,
            service,
            message,
            status: "Novo",
            createdAt: serverTimestamp()
        });

        feedback.textContent =
            "Solicitação enviada com sucesso! Em breve entrarei em contato.";

        feedback.style.color = "#65a5ff";

        contactForm.reset();

    } catch (error) {

        console.error("Erro ao enviar solicitação:", error);

        feedback.textContent =
            "Não foi possível enviar sua solicitação. Tente novamente.";

        feedback.style.color = "#ff7777";

    } finally {

        submitButton.disabled = false;
        submitButton.innerHTML = 'Enviar solicitação <span>↗</span>';

    }

});