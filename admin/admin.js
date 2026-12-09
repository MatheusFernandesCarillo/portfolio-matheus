
import { app, db } from "../js/firebase.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    collection,
    getDocs,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    runTransaction,
    serverTimestamp,
    arrayUnion
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// ========================================
// CONFIGURAÇÕES
// ========================================

const auth = getAuth(app);
const ADMIN_UID = "vfyawva3UQPc2WlpVTMoMfmczUz2";

const STATUS = {
    NEW: "Novo",
    PROGRESS: "Em atendimento",
    CONVERTED: "Convertido em projeto",
    COMPLETED: "Concluído",
    LOST: "Perdido"
};

const STATUS_LIST = Object.values(STATUS);

const PROJECT_STATUS = {
    PLANNING: "Planejamento",
    PROGRESS: "Em andamento",
    REVIEW: "Em revisão",
    COMPLETED: "Concluído",
    CANCELLED: "Cancelado"
};

const PROJECT_STATUS_LIST = Object.values(PROJECT_STATUS);

// ========================================
// ELEMENTOS
// ========================================

const loginContainer = document.getElementById("login-container");
const dashboardContainer = document.getElementById("dashboard-container");

const loginForm = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginFeedback = document.getElementById("login-feedback");

const pageTitle = document.getElementById("page-title");
const pageBreadcrumb = document.getElementById("page-breadcrumb");

const overviewPage = document.getElementById("overview-page");
const pipelinePage = document.getElementById("pipeline-page");
const projectsPage = document.getElementById("projects-page");

const navLinks = document.querySelectorAll(".nav-link");

const refreshButton = document.getElementById("refresh-button");
const logoutButton = document.getElementById("logout-button");

const totalLeads = document.getElementById("total-leads");
const newLeads = document.getElementById("new-leads");
const activeProjects = document.getElementById("active-projects");
const completedProjects = document.getElementById("completed-projects");

const summaryNew = document.getElementById("summary-new");
const summaryProgress = document.getElementById("summary-progress");
const summaryConverted = document.getElementById("summary-converted");
const summaryCompleted = document.getElementById("summary-completed");
const summaryLost = document.getElementById("summary-lost");

const recentProjects = document.getElementById("recent-projects");
const recentLeads = document.getElementById("recent-leads");

const leadsCount = document.getElementById("leads-count");
const searchInput = document.getElementById("search-leads");
const filterStatus = document.getElementById("filter-status");

const dashboardFeedback = document.getElementById("dashboard-feedback");

// Modal de solicitação
const modal = document.getElementById("lead-modal");
const closeModalButton = document.getElementById("close-modal-button");
const saveStatusButton = document.getElementById("save-status-button");
const deleteLeadButton = document.getElementById("delete-lead-button");
const convertLeadButton = document.getElementById("convert-lead-button");

const modalName = document.getElementById("modal-lead-name");
const modalEmail = document.getElementById("modal-lead-email");
const modalPhone = document.getElementById("modal-lead-phone");
const modalService = document.getElementById("modal-lead-service");
const modalDate = document.getElementById("modal-lead-date");
const modalMessage = document.getElementById("modal-lead-message");
const modalStatus = document.getElementById("modal-lead-status");
const modalFeedback = document.getElementById("modal-feedback");

// Área de projetos
const projectsNewButton = document.getElementById("projects-new-button");
const projectsCount = document.getElementById("projects-count");
const projectsList = document.getElementById("projects-list");
const projectsFeedback = document.getElementById("projects-feedback");
const filterProjectStatus = document.getElementById("filter-project-status");

// Modal de projeto
const projectModal = document.getElementById("project-modal");
const projectModalTitle = document.getElementById("project-modal-title");
const closeProjectModalButton = document.getElementById("close-project-modal-button");
const projectForm = document.getElementById("project-form");
const projectFormFeedback = document.getElementById("project-form-feedback");

const projectName = document.getElementById("project-name");
const projectClient = document.getElementById("project-client");
const projectService = document.getElementById("project-service");
const projectEmail = document.getElementById("project-email");
const projectPhone = document.getElementById("project-phone");
const projectDeadline = document.getElementById("project-deadline");
const projectValue = document.getElementById("project-value");
const projectStatus = document.getElementById("project-status");
const projectProgress = document.getElementById("project-progress");
const projectDescription = document.getElementById("project-description");

const cancelProjectButton = document.getElementById("cancel-project-button");
const saveProjectButton = document.getElementById("save-project-button");

// ========================================
// ESTADO
// ========================================

let leads = [];
let projects = [];

let currentLeadId = null;
let currentProjectId = null;
let pendingLeadId = null;
let draggedLeadId = null;

let projectDetailsModal = null;

const updatingLeads = new Set();

// ========================================
// FUNÇÕES AUXILIARES
// ========================================

function showFeedback(element, message, type = "success") {
    if (!element) return;

    element.textContent = message;
    element.className = `feedback-message ${type}`;
}

function clearFeedback(element) {
    if (!element) return;

    element.textContent = "";
    element.className = "";
}

function formatDate(timestamp) {
    if (!timestamp) return "Data indisponível";

    try {
        const date = timestamp.toDate
            ? timestamp.toDate()
            : new Date(timestamp);

        return new Intl.DateTimeFormat("pt-BR", {
            dateStyle: "short",
            timeStyle: "short"
        }).format(date);

    } catch {
        return "Data indisponível";
    }
}

function formatDeadline(value) {
    if (!value) return "Sem prazo definido";

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return "Sem prazo definido";
    }

    return new Intl.DateTimeFormat("pt-BR").format(date);
}

function formatCurrency(value) {
    const number = Number(value);

    if (!Number.isFinite(number) || number <= 0) {
        return "Não informado";
    }

    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    }).format(number);
}

function getLeadById(id) {
    return leads.find(lead => lead.id === id);
}

function getProjectById(id) {
    return projects.find(project => project.id === id);
}

function getInitials(name) {
    return (name || "Cliente")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part.charAt(0).toUpperCase())
        .join("");
}

function getStatusClass(status) {
    switch (status) {
        case STATUS.NEW: return "new";
        case STATUS.PROGRESS: return "progress";
        case STATUS.CONVERTED: return "converted";
        case STATUS.COMPLETED: return "completed";
        case STATUS.LOST: return "lost";
        default: return "new";
    }
}

function getProjectStatusClass(status) {
    switch (status) {
        case PROJECT_STATUS.PLANNING: return "planning";
        case PROJECT_STATUS.PROGRESS: return "progress";
        case PROJECT_STATUS.REVIEW: return "review";
        case PROJECT_STATUS.COMPLETED: return "completed";
        case PROJECT_STATUS.CANCELLED: return "cancelled";
        default: return "planning";
    }
}

function setText(element, value) {
    if (element) {
        element.textContent = value;
    }
}

function getDateValue(timestamp) {
    if (!timestamp) return "";

    try {
        const date = timestamp.toDate
            ? timestamp.toDate()
            : new Date(timestamp);

        if (Number.isNaN(date.getTime())) return "";

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;

    } catch {
        return "";
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function createProjectHistory(text, type = "update") {
    return {
        text,
        type,
        createdAt: new Date().toISOString()
    };
}

function formatHistoryDate(value) {
    if (!value) return "Data indisponível";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Data indisponível";
    }

    return new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short"
    }).format(date);
}

// ========================================
// NAVEGAÇÃO
// ========================================

function navigateTo(page) {
    const pages = {
        overview: overviewPage,
        pipeline: pipelinePage,
        projects: projectsPage
    };

    if (!pages[page]) page = "overview";

    Object.entries(pages).forEach(([key, element]) => {
        if (element) element.hidden = key !== page;
    });

    const titles = {
        overview: "Visão geral",
        pipeline: "Pipeline",
        projects: "Projetos"
    };

    setText(pageTitle, titles[page]);
    setText(pageBreadcrumb, titles[page]);

    navLinks.forEach(link => {
        link.classList.toggle("active", link.dataset.page === page);
    });

    if (page === "overview") updateDashboard();
    if (page === "pipeline") renderKanban();
    if (page === "projects") renderProjects();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

navLinks.forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        navigateTo(link.dataset.page);
    });
});

[
    "go-to-pipeline-button",
    "go-to-pipeline-button-bottom"
].forEach(id => {
    document.getElementById(id)?.addEventListener("click", () => {
        navigateTo("pipeline");
    });
});

document.getElementById("view-projects-button")?.addEventListener("click", () => {
    navigateTo("projects");
});

// ========================================
// LOGIN
// ========================================

loginForm?.addEventListener("submit", async event => {
    event.preventDefault();
    clearFeedback(loginFeedback);

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        showFeedback(loginFeedback, "Preencha seu e-mail e senha.", "error");
        return;
    }

    const button = document.getElementById("login-button");

    if (button) {
        button.disabled = true;
        button.textContent = "Entrando...";
    }

    try {
        await signInWithEmailAndPassword(auth, email, password);

    } catch (error) {
        console.error("Erro no login:", error);
        showFeedback(
            loginFeedback,
            "Não foi possível entrar. Verifique seu e-mail e senha.",
            "error"
        );

    } finally {
        if (button) {
            button.disabled = false;
            button.textContent = "Entrar no painel";
        }
    }
});

logoutButton?.addEventListener("click", async () => {
    await signOut(auth);
});

onAuthStateChanged(auth, async user => {
    if (!user) {
        loginContainer.hidden = false;
        dashboardContainer.hidden = true;
        return;
    }

    if (user.uid !== ADMIN_UID) {
        await signOut(auth);

        loginContainer.hidden = false;
        dashboardContainer.hidden = true;

        showFeedback(
            loginFeedback,
            "Esta conta não possui autorização administrativa.",
            "error"
        );

        return;
    }

    loginContainer.hidden = true;
    dashboardContainer.hidden = false;

    await loadData();
    navigateTo("overview");
});

// ========================================
// CARREGAR DADOS
// ========================================

async function loadData() {
    showFeedback(dashboardFeedback, "Atualizando informações...", "info");

    try {
        const [leadsSnapshot, projectsSnapshot] = await Promise.all([
            getDocs(collection(db, "solicitacoes")),
            getDocs(collection(db, "projetos"))
        ]);

        leads = leadsSnapshot.docs.map(document => ({
            id: document.id,
            ...document.data()
        }));

        projects = projectsSnapshot.docs.map(document => ({
            id: document.id,
            ...document.data()
        }));

        leads.sort((a, b) => {
            const dateA = a.createdAt?.toMillis?.() || 0;
            const dateB = b.createdAt?.toMillis?.() || 0;
            return dateB - dateA;
        });

        projects.sort((a, b) => {
            const dateA = a.createdAt?.toMillis?.() || 0;
            const dateB = b.createdAt?.toMillis?.() || 0;
            return dateB - dateA;
        });

        updateDashboard();
        renderKanban();
        renderProjects();

        clearFeedback(dashboardFeedback);

    } catch (error) {
        console.error("Erro ao carregar dados:", error);
        showFeedback(
            dashboardFeedback,
            "Erro ao carregar os dados do Firebase.",
            "error"
        );
    }
}

// ========================================
// DASHBOARD
// ========================================

function updateDashboard() {
    const total = leads.length;

    const totalNew = leads.filter(lead => lead.status === STATUS.NEW).length;
    const totalProgress = leads.filter(lead => lead.status === STATUS.PROGRESS).length;
    const totalConverted = leads.filter(lead => lead.status === STATUS.CONVERTED).length;
    const totalCompleted = leads.filter(lead => lead.status === STATUS.COMPLETED).length;
    const totalLost = leads.filter(lead => lead.status === STATUS.LOST).length;

    const totalActiveProjects = projects.filter(project =>
        [
            PROJECT_STATUS.PLANNING,
            PROJECT_STATUS.PROGRESS,
            PROJECT_STATUS.REVIEW
        ].includes(project.status)
    ).length;

    const totalCompletedProjects = projects.filter(
        project => project.status === PROJECT_STATUS.COMPLETED
    ).length;

    setText(totalLeads, total);
    setText(newLeads, totalNew);
    setText(activeProjects, totalActiveProjects);
    setText(completedProjects, totalCompletedProjects);

    setText(summaryNew, totalNew);
    setText(summaryProgress, totalProgress);
    setText(summaryConverted, totalConverted);
    setText(summaryCompleted, totalCompleted);
    setText(summaryLost, totalLost);

    renderRecentLeads();
    renderRecentProjects();
}

// ========================================
// SOLICITAÇÕES RECENTES
// ========================================

function renderRecentLeads() {
    if (!recentLeads) return;

    recentLeads.replaceChildren();

    const recent = leads.slice(0, 4);

    if (recent.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state compact";

        const title = document.createElement("h3");
        title.textContent = "Nenhuma solicitação recebida";

        const description = document.createElement("p");
        description.textContent =
            "Quando alguém preencher o formulário do site, a solicitação aparecerá aqui.";

        empty.append(title, description);
        recentLeads.appendChild(empty);
        return;
    }

    recent.forEach(lead => {
        const item = document.createElement("article");
        item.className = "recent-lead-item";

        const main = document.createElement("div");
        main.className = "recent-lead-main";

        const info = document.createElement("div");
        info.className = "recent-lead-info";

        const name = document.createElement("strong");
        name.className = "recent-lead-name";
        name.textContent = lead.name || "Cliente sem nome";

        const service = document.createElement("small");
        service.className = "recent-lead-service";
        service.textContent = lead.service || "Serviço não informado";

        info.append(name, service);

        const status = document.createElement("span");
        status.className = `status-badge ${getStatusClass(lead.status)}`;
        status.textContent = lead.status || STATUS.NEW;

        main.append(info, status);

        const footer = document.createElement("div");
        footer.className = "recent-lead-footer";

        const email = document.createElement("span");
        email.textContent = lead.email || "E-mail não informado";

        const phone = document.createElement("span");
        phone.textContent = lead.phone || "Telefone não informado";

        const date = document.createElement("span");
        date.textContent = formatDate(lead.createdAt);

        footer.append(email, phone, date);

        item.append(main, footer);

        item.addEventListener("click", () => openLeadModal(lead.id));

        recentLeads.appendChild(item);
    });
}

// ========================================
// PROJETOS RECENTES
// ========================================

function renderRecentProjects() {
    if (!recentProjects) return;

    recentProjects.replaceChildren();

    const recent = projects.slice(0, 3);

    if (recent.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state compact";

        const title = document.createElement("h3");
        title.textContent = "Nenhum projeto cadastrado";

        const description = document.createElement("p");
        description.textContent =
            "Seus projetos aparecerão aqui quando forem cadastrados ou convertidos.";

        empty.append(title, description);
        recentProjects.appendChild(empty);
        return;
    }

    recent.forEach(project => {
        const item = document.createElement("article");
        item.className = "recent-project-item";

        const main = document.createElement("div");
        main.className = "recent-project-main";

        const info = document.createElement("div");
        info.className = "recent-project-info";

        const name = document.createElement("strong");
        name.className = "recent-project-name";
        name.textContent = project.name || "Projeto sem nome";

        const client = document.createElement("small");
        client.className = "recent-project-client";
        client.textContent = project.client || "Cliente não informado";

        info.append(name, client);

        const status = document.createElement("span");
        status.className = `status-badge ${getProjectStatusClass(project.status)}`;
        status.textContent = project.status || PROJECT_STATUS.PLANNING;

        main.append(info, status);

        const footer = document.createElement("div");
        footer.className = "recent-project-footer";

        const service = document.createElement("span");
        service.textContent = project.service || "Serviço não informado";

        const progress = document.createElement("span");
        const progressValue = Math.min(
            100,
            Math.max(0, Number(project.progress) || 0)
        );

        progress.textContent = `${progressValue}% concluído`;

        footer.append(service, progress);

        item.append(main, footer);

        item.addEventListener("click", () => {
            navigateTo("projects");
            openProjectDetails(project.id);
        });

        recentProjects.appendChild(item);
    });
}

// ========================================
// FILTROS DO PIPELINE
// ========================================

function getFilteredLeads() {
    const search = searchInput?.value.trim().toLowerCase() || "";
    const selectedStatus = filterStatus?.value || "";

    return leads.filter(lead => {
        const matchesSearch =
            (lead.name || "").toLowerCase().includes(search) ||
            (lead.email || "").toLowerCase().includes(search) ||
            (lead.service || "").toLowerCase().includes(search);

        const matchesStatus = !selectedStatus || lead.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });
}

// ========================================
// CARTÕES DO KANBAN
// ========================================

function createLeadCard(lead) {
    const card = document.createElement("article");

    card.className = "kanban-card";
    card.draggable = lead.status !== STATUS.CONVERTED;
    card.dataset.id = lead.id;

    const top = document.createElement("div");
    top.className = "kanban-card-top";

    const name = document.createElement("h3");
    name.className = "kanban-card-name";
    name.textContent = lead.name || "Cliente sem nome";

    const menu = document.createElement("span");
    menu.className = "kanban-card-menu";
    menu.textContent = "•••";

    top.append(name, menu);

    const service = document.createElement("p");
    service.className = "kanban-card-service";
    service.textContent = lead.service || "Serviço não informado";

    const email = document.createElement("p");
    email.className = "kanban-card-email";
    email.textContent = lead.email || "E-mail não informado";

    const footer = document.createElement("div");
    footer.className = "kanban-card-footer";

    const date = document.createElement("span");
    date.className = "kanban-card-date";
    date.textContent = formatDate(lead.createdAt);

    const action = document.createElement("button");
    action.className = "kanban-card-action";
    action.type = "button";
    action.textContent = "Ver detalhes";
    action.dataset.action = "details";

    footer.append(date, action);
    card.append(top, service, email, footer);

    return card;
}

// ========================================
// RENDERIZAR KANBAN
// ========================================

function renderKanban() {
    const filteredLeads = getFilteredLeads();

    const columns = [
        {
            status: STATUS.NEW,
            container: document.getElementById("kanban-new"),
            count: document.getElementById("count-new")
        },
        {
            status: STATUS.PROGRESS,
            container: document.getElementById("kanban-progress"),
            count: document.getElementById("count-progress")
        },
        {
            status: STATUS.CONVERTED,
            container: document.getElementById("kanban-converted"),
            count: document.getElementById("count-converted")
        },
        {
            status: STATUS.COMPLETED,
            container: document.getElementById("kanban-completed"),
            count: document.getElementById("count-completed")
        },
        {
            status: STATUS.LOST,
            container: document.getElementById("kanban-lost"),
            count: document.getElementById("count-lost")
        }
    ];

    columns.forEach(column => {
        const container = column.container;
        if (!container) return;

        container.replaceChildren();

        const columnElement = container.closest(".kanban-column");

        if (columnElement) {
            columnElement.hidden = Boolean(
                filterStatus?.value &&
                filterStatus.value !== column.status
            );
        }

        const columnLeads = filteredLeads.filter(
            lead => lead.status === column.status
        );

        setText(column.count, columnLeads.length);

        if (columnLeads.length === 0) {
            const empty = document.createElement("div");
            empty.className = "kanban-empty";
            empty.textContent = "Nenhuma solicitação por aqui.";
            container.appendChild(empty);
            return;
        }

        columnLeads.forEach(lead => {
            container.appendChild(createLeadCard(lead));
        });
    });

    setText(
        leadsCount,
        `${filteredLeads.length} solicitaç${filteredLeads.length === 1 ? "ão" : "ões"}`
    );
}

// ========================================
// EVENTOS DOS CARTÕES
// ========================================

document.querySelectorAll(".kanban-cards").forEach(container => {

    container.addEventListener("click", event => {
        const button = event.target.closest('[data-action="details"]');
        if (!button) return;

        const card = button.closest(".kanban-card");
        if (card) openLeadModal(card.dataset.id);
    });

    container.addEventListener("dragstart", event => {
        const card = event.target.closest(".kanban-card");
        if (!card || card.dataset.id === undefined) return;

        const lead = getLeadById(card.dataset.id);

        if (!lead || lead.status === STATUS.CONVERTED) {
            event.preventDefault();
            return;
        }

        draggedLeadId = card.dataset.id;
        card.classList.add("dragging");

        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", draggedLeadId);
    });

    container.addEventListener("dragend", event => {
        const card = event.target.closest(".kanban-card");
        if (card) card.classList.remove("dragging");

        document.querySelectorAll(".kanban-cards").forEach(column => {
            column.classList.remove("drag-over");
        });

        draggedLeadId = null;
    });

    container.addEventListener("dragover", event => {
        event.preventDefault();
        if (!draggedLeadId) return;

        event.dataTransfer.dropEffect = "move";
        container.classList.add("drag-over");
    });

    container.addEventListener("dragleave", event => {
        if (!container.contains(event.relatedTarget)) {
            container.classList.remove("drag-over");
        }
    });

    container.addEventListener("drop", async event => {
        event.preventDefault();
        container.classList.remove("drag-over");

        const leadId =
            event.dataTransfer.getData("text/plain") || draggedLeadId;

        const column = container.closest(".kanban-column");
        const newStatus = column?.dataset.status;

        if (!leadId || !newStatus) return;

        if (newStatus === STATUS.CONVERTED) {
            showFeedback(
                dashboardFeedback,
                "Para converter uma solicitação, abra os detalhes e utilize o botão de conversão.",
                "info"
            );
            return;
        }

        await updateLeadStatus(leadId, newStatus);
    });
});

// ========================================
// ATUALIZAR STATUS DA SOLICITAÇÃO
// ========================================

async function updateLeadStatus(leadId, newStatus) {
    const lead = getLeadById(leadId);

    const allowedStatuses = [
        STATUS.NEW,
        STATUS.PROGRESS,
        STATUS.COMPLETED,
        STATUS.LOST
    ];

    if (!lead || !allowedStatuses.includes(newStatus)) return false;
    if (lead.status === STATUS.CONVERTED) return false;
    if (lead.status === newStatus) return true;
    if (updatingLeads.has(leadId)) return false;

    const previousStatus = lead.status;

    updatingLeads.add(leadId);
    lead.status = newStatus;

    updateDashboard();
    renderKanban();

    try {
        await updateDoc(doc(db, "solicitacoes", leadId), {
            status: newStatus
        });

        showFeedback(
            dashboardFeedback,
            `Solicitação movida para "${newStatus}".`,
            "success"
        );

        return true;

    } catch (error) {
        console.error("Erro ao atualizar status:", error);

        lead.status = previousStatus;

        updateDashboard();
        renderKanban();

        showFeedback(
            dashboardFeedback,
            "Não foi possível atualizar o status.",
            "error"
        );

        return false;

    } finally {
        updatingLeads.delete(leadId);
    }
}

// ========================================
// MODAL DE SOLICITAÇÃO
// ========================================

function openLeadModal(leadId) {
    const lead = getLeadById(leadId);
    if (!lead || !modal) return;

    currentLeadId = leadId;

    setText(modalName, lead.name || "Não informado");
    setText(modalEmail, lead.email || "Não informado");
    setText(modalPhone, lead.phone || "Não informado");
    setText(modalService, lead.service || "Não informado");
    setText(modalDate, formatDate(lead.createdAt));
    setText(modalMessage, lead.message || "Sem mensagem.");

    if (modalStatus) modalStatus.value = lead.status || STATUS.NEW;

    const converted = lead.status === STATUS.CONVERTED;

    if (convertLeadButton) {
        convertLeadButton.hidden = converted;
        convertLeadButton.disabled = converted;
    }

    if (deleteLeadButton) {
        deleteLeadButton.hidden = false;
        deleteLeadButton.disabled = false;
    }

    if (saveStatusButton) saveStatusButton.disabled = converted;
    if (modalStatus) modalStatus.disabled = converted;

    clearFeedback(modalFeedback);
    modal.hidden = false;
}

function closeLeadModal() {
    if (modal) modal.hidden = true;
    currentLeadId = null;
    clearFeedback(modalFeedback);
}

closeModalButton?.addEventListener("click", closeLeadModal);

modal?.addEventListener("click", event => {
    if (event.target === modal) closeLeadModal();
});

// ========================================
// SALVAR STATUS PELO MODAL
// ========================================

saveStatusButton?.addEventListener("click", async () => {
    if (!currentLeadId) return;

    const newStatus = modalStatus.value;

    if (!STATUS_LIST.includes(newStatus)) {
        showFeedback(modalFeedback, "Selecione um status válido.", "error");
        return;
    }

    if (newStatus === STATUS.CONVERTED) {
        showFeedback(
            modalFeedback,
            "Utilize o botão Converter em projeto para realizar essa ação.",
            "info"
        );
        return;
    }

    saveStatusButton.disabled = true;
    saveStatusButton.textContent = "Salvando...";

    const success = await updateLeadStatus(currentLeadId, newStatus);

    saveStatusButton.disabled = false;
    saveStatusButton.textContent = "Salvar alterações";

    if (success) {
        closeLeadModal();
    } else {
        showFeedback(modalFeedback, "Não foi possível salvar a alteração.", "error");
    }
});

// ========================================
// EXCLUIR SOLICITAÇÃO
// ========================================

deleteLeadButton?.addEventListener("click", async () => {
    if (!currentLeadId) return;

    const lead = getLeadById(currentLeadId);

    if (!lead) return;

        if (lead.status === STATUS.CONVERTED) {
            const hasLinkedProject = projects.some(
                project => project.sourceLeadId === lead.id
            );

            if (hasLinkedProject) {
                showFeedback(
                    modalFeedback,
                    "Esta solicitação ainda está vinculada a um projeto. Exclua o projeto primeiro.",
                    "error"
                );
                return;
            }
        }

    const confirmed = confirm(
        "Tem certeza que deseja excluir esta solicitação? Esta ação não pode ser desfeita."
    );

    if (!confirmed) return;

    const leadId = currentLeadId;

    deleteLeadButton.disabled = true;
    deleteLeadButton.textContent = "Excluindo...";

    try {
        await deleteDoc(doc(db, "solicitacoes", leadId));

        leads = leads.filter(lead => lead.id !== leadId);

        updateDashboard();
        renderKanban();
        closeLeadModal();

        showFeedback(
            dashboardFeedback,
            "Solicitação excluída com sucesso.",
            "success"
        );

    } catch (error) {
        console.error("Erro ao excluir solicitação:", error);

        showFeedback(
            modalFeedback,
            "Não foi possível excluir a solicitação.",
            "error"
        );

    } finally {
        deleteLeadButton.disabled = false;
        deleteLeadButton.textContent = "Excluir solicitação";
    }
});

// ========================================
// CONVERTER SOLICITAÇÃO EM PROJETO
// ========================================

convertLeadButton?.addEventListener("click", () => {
    if (!currentLeadId) return;

    const lead = getLeadById(currentLeadId);

    if (!lead || lead.status === STATUS.CONVERTED) {
        showFeedback(
            modalFeedback,
            "Esta solicitação já foi convertida em projeto.",
            "error"
        );
        return;
    }

    pendingLeadId = currentLeadId;

    openNewProjectModal({
        name: lead.service || "",
        client: lead.name || "",
        service: lead.service || "",
        email: lead.email || "",
        phone: lead.phone || "",
        description: lead.message || "",
        status: PROJECT_STATUS.PLANNING
    });

    closeLeadModal();
});

// ========================================
// PROJETOS - FILTROS
// ========================================

function getFilteredProjects() {
    const selectedStatus = filterProjectStatus?.value || "";

    return projects.filter(project => {
        return !selectedStatus || project.status === selectedStatus;
    });
}

// ========================================
// DETALHES DO PROJETO
// ========================================

function createProjectDetailsModal() {
    if (projectDetailsModal) return;

    projectDetailsModal = document.createElement("div");
    projectDetailsModal.id = "project-details-modal";
    projectDetailsModal.className = "modal-overlay";
    projectDetailsModal.hidden = true;

    projectDetailsModal.innerHTML = `
        <div class="modal-content project-details-content">

            <div class="modal-header">
                <div>
                    <span class="eyebrow">ACOMPANHAMENTO</span>
                    <h2 id="details-project-name">Projeto</h2>
                    <p id="details-project-client"></p>
                </div>

                <button
                    type="button"
                    class="modal-close"
                    id="close-project-details"
                >&times;</button>
            </div>

            <div id="details-project-content"></div>

            <div class="project-details-actions">
                    <button
                        type="button"
                        class="secondary-button"
                        id="details-edit-button"
                    >
                        Editar projeto
                    </button>

                    <button
                        type="button"
                        class="danger-button"
                        id="details-delete-button"
                    >
                        Excluir projeto
                    </button>
                </div>

        </div>
    `;

    document.body.appendChild(projectDetailsModal);

    document.getElementById("close-project-details")
        .addEventListener("click", closeProjectDetails);

    projectDetailsModal.addEventListener("click", event => {
        if (event.target === projectDetailsModal) {
            closeProjectDetails();
        }
    });

    document.getElementById("details-edit-button")
        .addEventListener("click", () => {
            if (!currentProjectId) return;

            const projectId = currentProjectId;

            closeProjectDetails();
            openProjectModal(projectId);
        });
        document.getElementById("details-delete-button")
        .addEventListener("click", deleteCurrentProject);
}

function openProjectDetails(projectId) {
    const project = getProjectById(projectId);
    if (!project) return;

    createProjectDetailsModal();

    currentProjectId = projectId;

    renderProjectDetails(project);
    projectDetailsModal.hidden = false;
}

function closeProjectDetails() {
    if (projectDetailsModal) {
        projectDetailsModal.hidden = true;
    }

    currentProjectId = null;
}
// ========================================
// EXCLUIR PROJETO
// ========================================


async function deleteCurrentProject() {
    if (!currentProjectId) return;

    const project = getProjectById(currentProjectId);
    if (!project) return;

    const confirmed = confirm(
        `Tem certeza que deseja excluir o projeto "${project.name || "Projeto sem nome"}"? A solicitação que originou este projeto também será excluída. Esta ação não pode ser desfeita.`
    );

    if (!confirmed) return;

    const projectId = currentProjectId;
    const deleteButton = document.getElementById("details-delete-button");

    if (deleteButton) {
        deleteButton.disabled = true;
        deleteButton.textContent = "Excluindo...";
    }

    try {
        let sourceLeadId = null;

        await runTransaction(db, async transaction => {
            const projectRef = doc(db, "projetos", projectId);
            const projectSnapshot = await transaction.get(projectRef);

            if (!projectSnapshot.exists()) {
                throw new Error("Projeto não encontrado no banco de dados.");
            }

            sourceLeadId = projectSnapshot.data().sourceLeadId || null;

            let leadRef = null;

            if (sourceLeadId) {
                leadRef = doc(db, "solicitacoes", sourceLeadId);
                await transaction.get(leadRef);
            }

            transaction.delete(projectRef);

            if (leadRef) {
                transaction.delete(leadRef);
            }
        });

        projects = projects.filter(item => item.id !== projectId);

        if (sourceLeadId) {
            leads = leads.filter(lead => lead.id !== sourceLeadId);
        }

        closeProjectDetails();

        updateDashboard();
        renderKanban();
        renderProjects();

        showFeedback(
            projectsFeedback,
            sourceLeadId
                ? "Projeto e solicitação de origem excluídos com sucesso."
                : "Projeto excluído com sucesso.",
            "success"
        );

    } catch (error) {
        console.error("Erro ao excluir projeto:", error);

        showFeedback(
            projectsFeedback,
            "Não foi possível excluir o projeto e sua solicitação. Verifique as permissões do Firebase.",
            "error"
        );

        if (deleteButton) {
            deleteButton.disabled = false;
            deleteButton.textContent = "Excluir projeto";
        }
    }
}


function renderProjectDetails(project) {
    const content = document.getElementById("details-project-content");
    if (!content) return;

    setText(
        document.getElementById("details-project-name"),
        project.name || "Projeto sem nome"
    );

    setText(
        document.getElementById("details-project-client"),
        project.client || "Cliente não informado"
    );

    const progress = Math.min(
        100,
        Math.max(0, Number(project.progress) || 0)
    );

    const history = Array.isArray(project.history)
        ? [...project.history].reverse()
        : [];

    const notes = Array.isArray(project.notes)
        ? [...project.notes].reverse()
        : [];

    content.innerHTML = `
        <div class="details-status-row">
            <span class="status-badge ${getProjectStatusClass(project.status)}">
                ${escapeHTML(project.status || PROJECT_STATUS.PLANNING)}
            </span>

            <span class="details-service">
                ${escapeHTML(project.service || "Serviço não informado")}
            </span>
        </div>

        <div class="details-stats">
            <div class="details-stat">
                <span>Progresso</span>
                <strong>${progress}%</strong>
                <div class="progress-track">
                    <div class="progress-fill" style="width:${progress}%"></div>
                </div>
            </div>

            <div class="details-stat">
                <span>Valor</span>
                <strong>${escapeHTML(formatCurrency(project.value))}</strong>
            </div>

            <div class="details-stat">
                <span>Prazo</span>
                <strong>${escapeHTML(formatDeadline(project.deadline))}</strong>
            </div>
        </div>

        <div class="details-section">
            <h3>Informações do cliente</h3>

            <div class="details-info-grid">
                <div>
                    <span>E-mail</span>
                    <p>${escapeHTML(project.email || "Não informado")}</p>
                </div>

                <div>
                    <span>Telefone</span>
                    <p>${escapeHTML(project.phone || "Não informado")}</p>
                </div>
            </div>
        </div>

        <div class="details-section">
            <h3>Descrição do projeto</h3>

            <p class="details-description">
                ${escapeHTML(project.description || "Nenhuma descrição cadastrada.")}
            </p>
        </div>

        <div class="details-section">
            <h3>Observações internas</h3>

            <form id="project-note-form" class="project-note-form">
                <textarea
                    id="project-note-input"
                    placeholder="Adicione uma observação sobre este projeto..."
                    required
                    maxlength="1000"
                ></textarea>

                <button type="submit" class="primary-button">
                    Adicionar observação
                </button>
            </form>

            <div class="project-notes-list">
                ${
                    notes.length
                        ? notes.map(note => `
                            <div class="project-note-item">
                                <p>${escapeHTML(note.text)}</p>
                                <span>${escapeHTML(formatHistoryDate(note.createdAt))}</span>
                            </div>
                        `).join("")
                        : `<p class="details-empty">Nenhuma observação registrada.</p>`
                }
            </div>
        </div>

        <div class="details-section">
            <h3>Histórico do projeto</h3>

            <div class="project-history-list">
                ${
                    history.length
                        ? history.map(item => `
                            <div class="project-history-item">
                                <span class="history-dot"></span>

                                <div>
                                    <p>${escapeHTML(item.text)}</p>
                                    <small>${escapeHTML(formatHistoryDate(item.createdAt))}</small>
                                </div>
                            </div>
                        `).join("")
                        : `<p class="details-empty">Nenhuma atualização registrada.</p>`
                }
            </div>
        </div>
    `;

    document.getElementById("project-note-form")
        ?.addEventListener("submit", saveProjectNote);
}

async function saveProjectNote(event) {
    event.preventDefault();

    if (!currentProjectId) return;

    const input = document.getElementById("project-note-input");
    const note = input?.value.trim();

    if (!note) return;

    const projectId = currentProjectId;

    try {
        await updateDoc(doc(db, "projetos", projectId), {
            notes: arrayUnion({
                text: note,
                createdAt: new Date().toISOString()
            }),
            updatedAt: serverTimestamp()
        });

        await loadData();

        const updatedProject = getProjectById(projectId);

        if (updatedProject && projectDetailsModal && !projectDetailsModal.hidden) {
            currentProjectId = projectId;
            renderProjectDetails(updatedProject);
        }

    } catch (error) {
        console.error("Erro ao salvar observação:", error);
        alert("Não foi possível salvar a observação.");
    }
}

// ========================================
// RENDERIZAR PROJETOS
// ========================================

function renderProjects() {
    if (!projectsList) return;

    projectsList.replaceChildren();

    const filteredProjects = getFilteredProjects();

    setText(
        projectsCount,
        `${filteredProjects.length} projeto${filteredProjects.length === 1 ? "" : "s"}`
    );

    if (filteredProjects.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const icon = document.createElement("div");
        icon.className = "empty-state-icon";
        icon.textContent = "◈";

        const title = document.createElement("h3");
        title.textContent = projects.length
            ? "Nenhum projeto encontrado"
            : "Seu espaço de projetos está vazio";

        const description = document.createElement("p");
        description.textContent = projects.length
            ? "Não existem projetos com esse status."
            : "Cadastre um projeto manualmente ou converta uma solicitação recebida.";

        const button = document.createElement("button");
        button.type = "button";
        button.className = "primary-button";
        button.textContent = "Novo projeto";
        button.addEventListener("click", openNewProjectModal);

        empty.append(icon, title, description, button);
        projectsList.appendChild(empty);
        return;
    }

    filteredProjects.forEach(project => {
        const card = document.createElement("article");
        card.className = "project-card";
        card.dataset.id = project.id;

        const header = document.createElement("div");
        header.className = "project-card-header";

        const titleArea = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = project.name || "Projeto sem nome";

        const client = document.createElement("p");
        client.textContent = project.client || "Cliente não informado";

        titleArea.append(name, client);

        const status = document.createElement("span");
        status.className = `status-badge ${getProjectStatusClass(project.status)}`;
        status.textContent = project.status || PROJECT_STATUS.PLANNING;

        header.append(titleArea, status);

        const service = document.createElement("p");
        service.className = "project-card-service";
        service.textContent = project.service || "Serviço não informado";

        const progressArea = document.createElement("div");
        progressArea.className = "project-card-progress";

        const progressHeader = document.createElement("div");

        const progressLabel = document.createElement("span");
        progressLabel.textContent = "Progresso";

        const progressValue = document.createElement("strong");
        const progress = Math.min(
            100,
            Math.max(0, Number(project.progress) || 0)
        );

        progressValue.textContent = `${progress}%`;

        progressHeader.append(progressLabel, progressValue);

        const progressTrack = document.createElement("div");
        progressTrack.className = "progress-track";

        const progressFill = document.createElement("div");
        progressFill.className = "progress-fill";
        progressFill.style.width = `${progress}%`;

        progressTrack.appendChild(progressFill);
        progressArea.append(progressHeader, progressTrack);

        const footer = document.createElement("div");
        footer.className = "project-card-footer";

        const deadline = document.createElement("span");
        deadline.textContent = `Prazo: ${formatDeadline(project.deadline)}`;

        const value = document.createElement("span");
        value.textContent = formatCurrency(project.value);

        footer.append(deadline, value);

        const viewButton = document.createElement("button");
        viewButton.type = "button";
        viewButton.className = "secondary-button";
        viewButton.textContent = "Ver projeto";

        viewButton.addEventListener("click", () => {
            openProjectDetails(project.id);
        });

        card.append(header, service, progressArea, footer, viewButton);

        card.addEventListener("click", event => {
            if (event.target.closest("button")) return;
            openProjectDetails(project.id);
        });

        projectsList.appendChild(card);
    });
}

// ========================================
// MODAL DE PROJETO
// ========================================

function resetProjectForm() {
    projectForm?.reset();

    if (projectProgress) projectProgress.value = 0;
    if (projectStatus) projectStatus.value = PROJECT_STATUS.PLANNING;

    clearFeedback(projectFormFeedback);
}

function openNewProjectModal(prefill = null) {
    currentProjectId = null;

    resetProjectForm();

    setText(
        projectModalTitle,
        pendingLeadId ? "Converter em projeto" : "Novo projeto"
    );

    if (prefill) {
        if (projectName) projectName.value = prefill.name || "";
        if (projectClient) projectClient.value = prefill.client || "";
        if (projectService) projectService.value = prefill.service || "";
        if (projectEmail) projectEmail.value = prefill.email || "";
        if (projectPhone) projectPhone.value = prefill.phone || "";
        if (projectDescription) projectDescription.value = prefill.description || "";
        if (projectStatus) projectStatus.value = prefill.status || PROJECT_STATUS.PLANNING;
    }

    if (projectModal) projectModal.hidden = false;
}

function openProjectModal(projectId) {
    const project = getProjectById(projectId);
    if (!project) return;

    currentProjectId = projectId;
    pendingLeadId = null;

    resetProjectForm();

    setText(projectModalTitle, "Editar projeto");

    if (projectName) projectName.value = project.name || "";
    if (projectClient) projectClient.value = project.client || "";
    if (projectService) projectService.value = project.service || "";
    if (projectEmail) projectEmail.value = project.email || "";
    if (projectPhone) projectPhone.value = project.phone || "";
    if (projectDeadline) projectDeadline.value = project.deadline || "";
    if (projectValue) projectValue.value = project.value ?? "";
    if (projectStatus) projectStatus.value = project.status || PROJECT_STATUS.PLANNING;
    if (projectProgress) projectProgress.value = project.progress ?? 0;
    if (projectDescription) projectDescription.value = project.description || "";

    if (projectModal) projectModal.hidden = false;
}

function closeProjectModal() {
    if (projectModal) projectModal.hidden = true;

    currentProjectId = null;
    pendingLeadId = null;

    resetProjectForm();
}

closeProjectModalButton?.addEventListener("click", closeProjectModal);
cancelProjectButton?.addEventListener("click", closeProjectModal);

projectModal?.addEventListener("click", event => {
    if (event.target === projectModal) closeProjectModal();
});

// ========================================
// SALVAR PROJETO
// ========================================

projectForm?.addEventListener("submit", async event => {
    event.preventDefault();

    const name = projectName?.value.trim() || "";
    const client = projectClient?.value.trim() || "";
    const service = projectService?.value.trim() || "";

    if (!name || !client || !service) {
        showFeedback(
            projectFormFeedback,
            "Preencha o nome do projeto, cliente e serviço.",
            "error"
        );
        return;
    }

    const progress = Math.min(
        100,
        Math.max(0, Number(projectProgress?.value) || 0)
    );

    const selectedStatus = projectStatus?.value || PROJECT_STATUS.PLANNING;

    if (!PROJECT_STATUS_LIST.includes(selectedStatus)) {
        showFeedback(projectFormFeedback, "Selecione um status válido.", "error");
        return;
    }

    const projectData = {
        name,
        client,
        service,
        email: projectEmail?.value.trim() || "",
        phone: projectPhone?.value.trim() || "",
        deadline: projectDeadline?.value || "",
        value: Number(projectValue?.value) || 0,
        status: selectedStatus,
        progress,
        description: projectDescription?.value.trim() || "",
        updatedAt: serverTimestamp()
    };

    if (saveProjectButton) {
        saveProjectButton.disabled = true;
        saveProjectButton.textContent = "Salvando...";
    }

    try {
        // Conversão de solicitação em projeto
        if (pendingLeadId) {
            const leadId = pendingLeadId;
            const lead = getLeadById(leadId);

            if (!lead || lead.status === STATUS.CONVERTED) {
                throw new Error("Esta solicitação já foi convertida ou não existe.");
            }

            await runTransaction(db, async transaction => {
                const leadRef = doc(db, "solicitacoes", leadId);
                const leadSnapshot = await transaction.get(leadRef);

                if (!leadSnapshot.exists()) {
                    throw new Error("A solicitação não foi encontrada.");
                }

                const currentLead = leadSnapshot.data();

                if (currentLead.status === STATUS.CONVERTED) {
                    throw new Error("Esta solicitação já foi convertida.");
                }

                const projectRef = doc(collection(db, "projetos"));

                transaction.set(projectRef, {
                    ...projectData,
                    sourceLeadId: leadId,
                    history: [
                        createProjectHistory(
                            "Projeto criado a partir de uma solicitação.",
                            "created"
                        )
                    ],
                    notes: [],
                    createdAt: serverTimestamp()
                });

                transaction.update(leadRef, {
                    status: STATUS.CONVERTED
                });
            });

            await loadData();
            closeProjectModal();

            showFeedback(
                dashboardFeedback,
                "Solicitação convertida em projeto com sucesso!",
                "success"
            );

            navigateTo("projects");

        // Edição de projeto existente
        } else if (currentProjectId) {
            const projectId = currentProjectId;
            const previousProject = getProjectById(projectId);

            if (!previousProject) {
                throw new Error("Projeto não encontrado.");
            }

            const historyMessages = [];

            if (previousProject.status !== selectedStatus) {
                historyMessages.push(
                    createProjectHistory(
                        `Status alterado de "${previousProject.status || PROJECT_STATUS.PLANNING}" para "${selectedStatus}".`
                    )
                );
            }

            if (Number(previousProject.progress || 0) !== progress) {
                historyMessages.push(
                    createProjectHistory(
                        `Progresso atualizado de ${previousProject.progress || 0}% para ${progress}%.`
                    )
                );
            }

            if (historyMessages.length) {
                projectData.history = arrayUnion(...historyMessages);
            }

            await updateDoc(doc(db, "projetos", projectId), projectData);

            await loadData();
            closeProjectModal();

            showFeedback(
                projectsFeedback,
                "Projeto atualizado com sucesso.",
                "success"
            );

        // Cadastro manual
        } else {
            await addDoc(collection(db, "projetos"), {
                ...projectData,
                sourceLeadId: null,
                history: [
                    createProjectHistory("Projeto cadastrado.", "created")
                ],
                notes: [],
                createdAt: serverTimestamp()
            });

            await loadData();
            closeProjectModal();
            navigateTo("projects");

            showFeedback(
                projectsFeedback,
                "Projeto cadastrado com sucesso.",
                "success"
            );
        }

    } catch (error) {
        console.error("Erro ao salvar projeto:", error);

        showFeedback(
            projectFormFeedback,
            error.message || "Não foi possível salvar o projeto.",
            "error"
        );

    } finally {
        if (saveProjectButton) {
            saveProjectButton.disabled = false;
            saveProjectButton.textContent = "Salvar projeto";
        }
    }
});

// ========================================
// BOTÕES DE NOVO PROJETO
// ========================================

projectsNewButton?.addEventListener("click", () => {
    pendingLeadId = null;
    openNewProjectModal();
});

document.getElementById("new-project-button")?.addEventListener("click", () => {
    pendingLeadId = null;
    openNewProjectModal();
});

document.getElementById("empty-new-project-button")?.addEventListener("click", () => {
    pendingLeadId = null;
    openNewProjectModal();
});

// ========================================
// PESQUISA E FILTROS
// ========================================

searchInput?.addEventListener("input", renderKanban);
filterStatus?.addEventListener("change", renderKanban);
filterProjectStatus?.addEventListener("change", renderProjects);

// ========================================
// ATUALIZAR DADOS
// ========================================

refreshButton?.addEventListener("click", loadData);
