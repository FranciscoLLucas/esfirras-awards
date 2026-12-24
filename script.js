import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    addDoc, 
    getDocs, 
    deleteDoc, 
    doc, 
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

/**
 * =================================================================
 * 1. CONFIGURAÇÃO DO FIREBASE (SUAS CREDENCIAIS)
 * =================================================================
 */
const firebaseConfig = {
    apiKey: "AIzaSyCB_5psqsLiraNV74Kq2EhlXCy_j3KBQvQ",
    authDomain: "esfirras-awards.firebaseapp.com",
    projectId: "esfirras-awards",
    storageBucket: "esfirras-awards.firebasestorage.app",
    messagingSenderId: "643448975012",
    appId: "1:643448975012:web:2c7c6d7a77369ff2494031"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/**
 * =================================================================
 * 2. CONFIGURAÇÕES DO ORGANIZADOR
 * =================================================================
 */
const SENHA_ADMIN = "admin123"; // <-- Troque aqui a senha do painel secreto
const STORAGE_KEY = "esfirras_victin_awards_v1";

/**
 * =================================================================
 * 3. FOTOS DOS CANDIDATOS
 * =================================================================
 */
const CANDIDATOS_FOTOS = {
    // Momento do ano
    "Docedeformoga": "fotos/docedeformoga.jpeg",
    "UFC": "fotos/ufc.jpeg",
    "Encontro das esfirras meladas": "fotos/esfirras.jpeg",

    // Pessoas / Participantes
    "Vitinho": "fotos/vitinho.jpeg",
    "Victin": "fotos/victin.jpg",
    "Koorb": "fotos/koorb.jpeg",
    "Calebe": "fotos/calebe.png",
    "Antonio": "fotos/antonio.jpeg",
    "Joao": "fotos/joao.jpeg",
    "joao": "fotos/joao.jpeg",
    "vitinho": "fotos/vitinho.jpeg",
    "Lwan": "fotos/lwan.jpg",
    "Vitu": "fotos/vitinho.jpeg",
    "chico": "fotos/koorb.jpeg",
    "Franciso": "fotos/koorb.jpeg",
    "Lucas França": "fotos/lucas_franca.jpeg",

    // Times
    "IronCore": "fotos/ic.png",
    "LowProfile": "fotos/lp.png",

    // Jogos
    "Super Battle Golf": "fotos/spg.jpg",
    "Fortnite": "fotos/fort.jpg",
    "Valorant": "fotos/valorant.png",

    // Apaixonado do ano
    "Vitinho/ Ana calorina e ana Caroline": "",
    "Victin/ jeyza": "",
    "Joao/ Um bocado de mulheres q demoraria para falar nome por nome": "",

    // Casal do ano
    "Vitino e calebe": "fotos/calebe_vitu.jpeg",
    "Mateus e Victin": "fotos/teu_victin.jpeg",
    "Lwan e vitinho": "fotos/lwan_vitu.jpeg"
};

/**
 * =================================================================
 * 4. LISTA DE CATEGORIAS E INDICADOS
 * =================================================================
 */
const CATEGORIAS = [
    {
        id: "momento_do_ano",
        titulo: "Momento do ano",
        icone: "flame",
        opcoes: [
            "Docedeformoga",
            "UFC",
            "Encontro das esfirras meladas"
        ]
    },
    {
        id: "stream_do_ano",
        titulo: "Stream do Ano",
        icone: "tv",
        opcoes: [
            "Vitinho",
            "Victin",
            "Koorb"
        ]
    },
    {
        id: "enxerido_do_grupo",
        titulo: "Enxerido do grupo",
        icone: "eye",
        opcoes: [
            "Calebe",
            "Antonio",
            "Joao"
        ]
    },
    {
        id: "melador_do_grupo",
        titulo: "Melador do grupo",
        icone: "droplets",
        opcoes: [
            "Lwan",
            "Vitu",
            "Joao"
        ]
    },
    {
        id: "time_do_ano",
        titulo: "Time do Ano",
        icone: "swords",
        opcoes: [
            "IronCore",
            "LowProfile"
        ]
    },
    {
        id: "igl_do_ano",
        titulo: "Igl Do Ano",
        icone: "crown",
        opcoes: [
            "Koorb",
            "Lwan"
        ]
    },
    {
        id: "zebct_do_ano",
        titulo: "Zebct do ano",
        icone: "laugh",
        opcoes: [
            "Koorb",
            "chico",
            "Franciso"
        ]
    },
    {
        id: "jogo_do_ano",
        titulo: "Jogo do Ano",
        icone: "gamepad-2",
        opcoes: [
            "Super Battle Golf",
            "Fortnite",
            "Valorant"
        ]
    },
    {
        id: "apaixonado_ano",
        titulo: "Apaixonado ano",
        icone: "heart",
        opcoes: [
            "Vitinho/ Ana calorina e ana Caroline",
            "Victin/ jeyza",
            "Joao/ Um bocado de mulheres q demoraria para falar nome por nome"
        ]
    },
    {
        id: "melhor_amigo_julia_teles",
        titulo: "Melhor amigo da julia teles",
        icone: "users",
        opcoes: [
            "Lucas França",
            "joao",
            "vitinho"
        ]
    },
    {
        id: "casal_do_ano",
        titulo: "Casal do ano",
        icone: "heart-handshake",
        opcoes: [
            "Vitino e calebe",
            "Mateus e Victin",
            "Lwan e vitinho"
        ]
    }
];

// Estado das seleções atuais do usuário
let currentSelections = {};

/**
 * =================================================================
 * INICIALIZAÇÃO DA PÁGINA
 * =================================================================
 */
document.addEventListener("DOMContentLoaded", () => {
    renderCategories();
    updateProgress();
    checkIfAlreadyVoted();
    lucide.createIcons();

    document.getElementById("votingForm").addEventListener("submit", handleVoteSubmit);
});

// Gera um avatar SVG elegante com as iniciais caso a foto ainda não tenha sido adicionada
function getFallbackAvatarSVG(name) {
    const initials = name
        .split(/[\s\/]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word[0].toUpperCase())
        .join("");

    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
            <defs>
                <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#22222B"/>
                    <stop offset="100%" stop-color="#0F0F13"/>
                </linearGradient>
            </defs>
            <rect width="120" height="120" fill="url(#bg)"/>
            <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#D4AF37" font-family="Cinzel, serif" font-size="38" font-weight="700">${initials || "★"}</text>
        </svg>
    `;
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

// Renderiza todas as categorias e cards na tela
function renderCategories() {
    const container = document.getElementById("categoriesContainer");
    container.innerHTML = "";

    CATEGORIAS.forEach((cat, index) => {
        const section = document.createElement("section");
        section.id = `cat-${cat.id}`;
        section.className = "rounded-3xl bg-obsidian-900/60 border border-white/10 p-5 sm:p-7 backdrop-blur-sm";

        const gridCols = cat.opcoes.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3";

        const cardsHTML = cat.opcoes.map((opcao, optIdx) => {
            const photoUrl = CANDIDATOS_FOTOS[opcao] || "";
            const fallbackUrl = getFallbackAvatarSVG(opcao);
            const safeId = `${cat.id}_${optIdx}`;

            return `
                <button
                    type="button"
                    data-category="${cat.id}"
                    data-option="${escapeHtml(opcao)}"
                    onclick="selectOption('${cat.id}', ${optIdx})"
                    id="card-${safeId}"
                    class="nominee-card group relative w-full text-left rounded-2xl p-4 sm:p-5 flex flex-col items-center text-center cursor-pointer"
                >
                    <div class="check-badge absolute top-3 right-3 w-7 h-7 rounded-full bg-gold-400 text-obsidian-950 flex items-center justify-center opacity-0 scale-75 transition-all duration-200 shadow-lg">
                        <i data-lucide="check" class="w-4 h-4 stroke-[3]"></i>
                    </div>

                    <div class="avatar-ring w-24 h-24 sm:w-28 sm:h-28 rounded-full mb-4 shrink-0 overflow-hidden transition-transform duration-300 group-hover:scale-105">
                        <img
                            src="${photoUrl || fallbackUrl}"
                            alt="${escapeHtml(opcao)}"
                            onerror="this.onerror=null; this.src='${fallbackUrl}';"
                            class="w-full h-full object-cover rounded-full bg-obsidian-950"
                            loading="lazy"
                        >
                    </div>

                    <span class="font-semibold text-sm sm:text-base text-zinc-100 group-hover:text-gold-200 transition leading-snug">
                        ${escapeHtml(opcao)}
                    </span>

                    <span class="mt-2 text-[11px] uppercase tracking-widest text-zinc-500 group-hover:text-gold-400/80 transition">
                        Selecionar
                    </span>
                </button>
            `;
        }).join("");

        section.innerHTML = `
            <div class="flex items-center justify-between gap-3 mb-5 border-b border-white/5 pb-4">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-gold-400/10 border border-gold-400/30 flex items-center justify-center shrink-0">
                        <i data-lucide="${cat.icone}" class="w-5 h-5 text-gold-300"></i>
                    </div>
                    <div>
                        <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-400/80">
                            Categoria ${String(index + 1).padStart(2, "0")}
                        </span>
                        <h2 class="font-display font-bold text-lg sm:text-2xl text-white">
                            ${escapeHtml(cat.titulo)}
                        </h2>
                    </div>
                </div>
                <span id="status-${cat.id}" class="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/5 text-zinc-400 border border-white/10">
                    Pendente
                </span>
            </div>

            <div class="grid grid-cols-1 ${gridCols} gap-4">
                ${cardsHTML}
            </div>
        `;

        container.appendChild(section);
    });
}

// Seleciona um candidato dentro de uma categoria
function selectOption(categoryId, optionIndex) {
    const category = CATEGORIAS.find(c => c.id === categoryId);
    if (!category) return;

    const optionValue = category.opcoes[optionIndex];
    currentSelections[categoryId] = optionValue;

    category.opcoes.forEach((_, idx) => {
        const card = document.getElementById(`card-${categoryId}_${idx}`);
        const badge = card.querySelector(".check-badge");
        if (idx === optionIndex) {
            card.classList.add("selected");
            badge.classList.remove("opacity-0", "scale-75");
            badge.classList.add("opacity-100", "scale-100");
        } else {
            card.classList.remove("selected");
            badge.classList.add("opacity-0", "scale-75");
            badge.classList.remove("opacity-100", "scale-100");
        }
    });

    const statusEl = document.getElementById(`status-${categoryId}`);
    if (statusEl) {
        statusEl.className = "hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-gold-400/15 text-gold-300 border border-gold-400/40";
        statusEl.innerHTML = `<i data-lucide="check" class="w-3 h-3"></i> Escolhido`;
        lucide.createIcons();
    }

    document.getElementById("validationMessage").classList.add("hidden");
    updateProgress();
}

// Atualiza a barra de progresso no topo
function updateProgress() {
    const answered = Object.keys(currentSelections).length;
    const total = CATEGORIAS.length;
    const percent = Math.round((answered / total) * 100);

    document.getElementById("progressBar").style.width = `${percent}%`;
    document.getElementById("progressText").textContent = `${answered}/${total}`;
}

/**
 * =================================================================
 * ENVIO E ARMAZENAMENTO DOS VOTOS (FIREBASE + LOCALSTORAGE)
 * =================================================================
 */
async function handleVoteSubmit(e) {
    e.preventDefault();

    const voterName = document.getElementById("voterName").value.trim();
    const validationBox = document.getElementById("validationMessage");
    const validationText = document.getElementById("validationText");
    const submitBtn = document.getElementById("submitBtn");

    if (!voterName) {
        validationText.textContent = "Por favor, digite seu nome ou apelido no topo antes de enviar.";
        validationBox.classList.remove("hidden");
        document.getElementById("voterName").focus();
        return;
    }

    const missingCategory = CATEGORIAS.find(cat => !currentSelections[cat.id]);
    if (missingCategory) {
        validationText.textContent = `Falta votar na categoria: "${missingCategory.titulo}".`;
        validationBox.classList.remove("hidden");
        document.getElementById(`cat-${missingCategory.id}`).scrollIntoView({ behavior: "smooth", block: "center" });
        return;
    }

    validationBox.classList.add("hidden");

    // Desabilita o botão enquanto envia
    const originalBtnHTML = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i> Enviando...`;
    lucide.createIcons();

    const voteRecord = {
        id: Date.now(),
        votante: voterName,
        dataHora: new Date().toLocaleString("pt-BR"),
        escolhas: { ...currentSelections }
    };

    try {
        // 1. Envia para o Firebase Firestore
        await addDoc(collection(db, "votos"), {
            votante: voterName,
            dataHora: voteRecord.dataHora,
            criadoEm: serverTimestamp(),
            escolhas: { ...currentSelections }
        });

        // 2. Salva backup no localStorage
        const existingVotes = getStoredVotes();
        existingVotes.push(voteRecord);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(existingVotes));

        fireConfetti();

        document.getElementById("lastVoterName").textContent = voterName;
        document.getElementById("alreadyVotedBanner").classList.remove("hidden");
        document.getElementById("votingForm").classList.add("hidden");
        openSuccessModal();
    } catch (err) {
        console.error("Erro ao salvar voto no Firebase:", err);
        validationText.textContent = "Erro ao enviar seu voto para o servidor. Verifique sua conexão e tente novamente.";
        validationBox.classList.remove("hidden");
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
        lucide.createIcons();
    }
}

function fireConfetti() {
    const colors = ["#D4AF37", "#FFF6D6", "#F5E1A4", "#B8901E", "#FFFFFF"];
    confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 },
        colors: colors
    });
    setTimeout(() => {
        confetti({
            particleCount: 55,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: colors
        });
        confetti({
            particleCount: 55,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: colors
        });
    }, 250);
}

function getStoredVotes() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function checkIfAlreadyVoted() {
    const votes = getStoredVotes();
    if (votes.length > 0) {
        const last = votes[votes.length - 1];
        document.getElementById("lastVoterName").textContent = last.votante;
        document.getElementById("alreadyVotedBanner").classList.remove("hidden");
        document.getElementById("votingForm").classList.add("hidden");
    } else {
        document.getElementById("alreadyVotedBanner").classList.add("hidden");
        document.getElementById("votingForm").classList.remove("hidden");
    }
}

function resetVoteForm() {
    currentSelections = {};
    document.getElementById("voterName").value = "";
    document.getElementById("alreadyVotedBanner").classList.add("hidden");
    renderCategories();
    updateProgress();
    lucide.createIcons();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function openSuccessModal() {
    const modal = document.getElementById("successModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function closeSuccessModal() {
    const modal = document.getElementById("successModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

/**
 * =================================================================
 * PAINEL ADMIN SECRETO (CONTAGEM LOCAL, EXPORTAÇÃO E LIMPAR VOTOS)
 * =================================================================
 */
function openAdminLogin() {
    const modal = document.getElementById("adminLoginModal");
    document.getElementById("adminPasswordInput").value = "";
    document.getElementById("adminLoginError").classList.add("hidden");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    setTimeout(() => document.getElementById("adminPasswordInput").focus(), 100);
}

function closeAdminLogin() {
    const modal = document.getElementById("adminLoginModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

function handleAdminLogin(e) {
    e.preventDefault();
    const pass = document.getElementById("adminPasswordInput").value;
    if (pass === SENHA_ADMIN) {
        closeAdminLogin();
        openAdminPanel();
    } else {
        document.getElementById("adminLoginError").classList.remove("hidden");
    }
}

function openAdminPanel() {
    document.getElementById("adminToast").classList.add("hidden");
    renderAdminData();
    document.getElementById("adminPanelModal").classList.remove("hidden");
    document.body.classList.add("overflow-hidden");
    lucide.createIcons();
}

function closeAdminPanel() {
    document.getElementById("adminPanelModal").classList.add("hidden");
    document.body.classList.remove("overflow-hidden");
}

function switchAdminTab(tab) {
    const tabs = {
        results: { btn: "tabResultsBtn", panel: "adminTabResults" },
        voters: { btn: "tabVotersBtn", panel: "adminTabVoters" },
        github: { btn: "tabGithubBtn", panel: "adminTabGithub" }
    };

    Object.keys(tabs).forEach(key => {
        const isActive = key === tab;
        document.getElementById(tabs[key].panel).classList.toggle("hidden", !isActive);
        const btn = document.getElementById(tabs[key].btn);
        btn.className = isActive
            ? "pb-3 border-b-2 border-gold-400 text-gold-300 font-semibold whitespace-nowrap cursor-pointer"
            : "pb-3 border-b-2 border-transparent text-zinc-400 hover:text-white font-medium whitespace-nowrap cursor-pointer";
    });
}

// Guarda os votos carregados do Firebase em memória para exportar JSON/CSV
let adminVotesCache = [];

async function fetchFirebaseVotes() {
    const snapshot = await getDocs(collection(db, "votos"));
    return snapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
    }));
}

async function renderAdminData() {
    const resultsContainer = document.getElementById("adminTabResults");
    const votersContainer = document.getElementById("adminTabVoters");
    resultsContainer.innerHTML = `<p class="text-sm text-zinc-400 col-span-full text-center py-8">Carregando votos do Firebase...</p>`;

    try {
        const votes = await fetchFirebaseVotes();
        adminVotesCache = votes;
        document.getElementById("adminTotalVotes").textContent = votes.length;

        // Renderiza contagem por categoria
        resultsContainer.innerHTML = CATEGORIAS.map(cat => {
            const counts = {};
            cat.opcoes.forEach(opt => (counts[opt] = 0));
            votes.forEach(v => {
                const choice = v.escolhas && v.escolhas[cat.id];
                if (choice && counts[choice] !== undefined) counts[choice]++;
            });

            const maxCount = Math.max(0, ...Object.values(counts));

            const barsHTML = cat.opcoes.map(opt => {
                const c = counts[opt];
                const pct = votes.length > 0 ? Math.round((c / votes.length) * 100) : 0;
                const isLeader = votes.length > 0 && c === maxCount && c > 0;

                return `
                    <div class="space-y-1">
                        <div class="flex items-center justify-between text-xs gap-2">
                            <span class="${isLeader ? "text-gold-200 font-bold" : "text-zinc-300"} truncate">
                                ${isLeader ? "👑 " : ""}${escapeHtml(opt)}
                            </span>
                            <span class="text-zinc-400 tabular-nums shrink-0">${c} voto${c !== 1 ? "s" : ""} (${pct}%)</span>
                        </div>
                        <div class="h-2.5 bg-obsidian-950 rounded-full overflow-hidden border border-white/5">
                            <div class="h-full rounded-full transition-all duration-500 ${isLeader ? "bg-gradient-to-r from-gold-500 to-gold-200" : "bg-zinc-600"}" style="width: ${pct}%"></div>
                        </div>
                    </div>
                `;
            }).join("");

            return `
                <div class="rounded-2xl bg-obsidian-950/90 border border-white/10 p-4 space-y-3">
                    <h4 class="font-display font-bold text-sm text-gold-300">${escapeHtml(cat.titulo)}</h4>
                    <div class="space-y-3">${barsHTML}</div>
                </div>
            `;
        }).join("");

        // Renderiza lista de votantes
        if (votes.length === 0) {
            votersContainer.innerHTML = `<p class="text-sm text-zinc-500 text-center py-8">Nenhum voto registrado no Firebase ainda.</p>`;
        } else {
            votersContainer.innerHTML = votes
                .slice()
                .reverse()
                .map(v => {
                    const escolhasHTML = CATEGORIAS.map(cat => `
                        <div class="text-xs text-zinc-400">
                            <span class="text-zinc-500">${escapeHtml(cat.titulo)}:</span>
                            <span class="text-zinc-200 font-medium">${escapeHtml((v.escolhas && v.escolhas[cat.id]) || "-")}</span>
                        </div>
                    `).join("");

                    return `
                        <div class="rounded-2xl bg-obsidian-950 border border-white/10 p-4">
                            <div class="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-white/5">
                                <span class="font-bold text-gold-200 text-sm">${escapeHtml(v.votante || "Anônimo")}</span>
                                <span class="text-[11px] text-zinc-500">${escapeHtml(v.dataHora || "-")}</span>
                            </div>
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">${escolhasHTML}</div>
                        </div>
                    `;
                })
                .join("");
        }
    } catch (err) {
        console.error("Erro ao buscar votos do Firebase:", err);
        resultsContainer.innerHTML = `<p class="text-sm text-red-400 col-span-full text-center py-8">Erro ao carregar votos do Firebase. Verifique se as Rules permitem leitura (read).</p>`;
    }
}

function exportVotesJSON() {
    const votes = getStoredVotes();
    const blob = new Blob([JSON.stringify(votes, null, 2)], { type: "application/json" });
    downloadBlob(blob, "votos-esfirras-victin-awards.json");
}

function exportVotesCSV() {
    const votes = getStoredVotes();
    const headers = ["Votante", "Data/Hora", ...CATEGORIAS.map(c => c.titulo)];
    const rows = votes.map(v => [
        v.votante,
        v.dataHora,
        ...CATEGORIAS.map(c => v.escolhas[c.id] || "")
    ]);

    const csvContent = [headers, ...rows]
        .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
        .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    downloadBlob(blob, "votos-esfirras-victin-awards.csv");
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

function confirmClearVotes() {
    const modal = document.getElementById("clearConfirmModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function closeClearConfirm() {
    const modal = document.getElementById("clearConfirmModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

async function clearAllVotes() {
    try {
        // Busca todos os votos salvos no Firebase
        const snapshot = await getDocs(collection(db, "votos"));

        // Apaga um por um
        const deletePromises = snapshot.docs.map((documento) =>
            deleteDoc(doc(db, "votos", documento.id))
        );
        await Promise.all(deletePromises);

        // Limpa o localStorage e libera o formulário
        localStorage.removeItem(STORAGE_KEY);
        currentSelections = {};
        document.getElementById("voterName").value = "";
        document.getElementById("alreadyVotedBanner").classList.add("hidden");
        document.getElementById("votingForm").classList.remove("hidden");

        renderCategories();
        updateProgress();
        renderAdminData();
        closeClearConfirm();

        const toast = document.getElementById("adminToast");
        toast.classList.remove("hidden");
        lucide.createIcons();
    } catch (err) {
        console.error("Erro ao limpar votos no Firebase:", err);
        alert("Não foi possível apagar do Firebase. Verifique as regras de segurança (Rules) no Console.");
    }
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Expõe as funções para o HTML (necessário quando usa type="module")
window.selectOption = selectOption;
window.openSuccessModal = openSuccessModal;
window.closeSuccessModal = closeSuccessModal;
window.openAdminLogin = openAdminLogin;
window.closeAdminLogin = closeAdminLogin;
window.handleAdminLogin = handleAdminLogin;
window.closeAdminPanel = closeAdminPanel;
window.switchAdminTab = switchAdminTab;
window.exportVotesJSON = exportVotesJSON;
window.exportVotesCSV = exportVotesCSV;
window.confirmClearVotes = confirmClearVotes;
window.closeClearConfirm = closeClearConfirm;
window.clearAllVotes = clearAllVotes;