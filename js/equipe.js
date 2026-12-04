
import {
    database,
    ref,
    onValue
} from "./firebase.js";

const teamOptions = document.querySelectorAll(".team-option");
const selectionMessage = document.getElementById("selection-message");
const enterButton = document.getElementById("enter-button");

const identificationSection =
    document.getElementById("identification-section");

const missionSection = document.getElementById("mission-section");
const currentTeam = document.getElementById("current-team");

// Elementos da missão
const dossierList = document.querySelector(".dossier-list");
const missionNotice = document.querySelector(".mission-notice");

let selectedTeam = null;
let equipeAtual = null;

// Selecionar equipe
teamOptions.forEach((option) => {
    option.addEventListener("click", () => {
        teamOptions.forEach((item) => {
            item.classList.remove("selected");
        });

        option.classList.add("selected");
        selectedTeam = option.dataset.team;

        selectionMessage.textContent =
            `EQUIPE ${selectedTeam} SELECIONADA.`;

        enterButton.disabled = false;
    });
});

// Confirmar identificação
enterButton.addEventListener("click", () => {
    if (!selectedTeam) return;

    localStorage.setItem("equipeSelecionada", selectedTeam);
    mostrarCentral(selectedTeam);
});

// Mostrar central da equipe
function mostrarCentral(numero) {
    equipeAtual = numero;

    currentTeam.textContent = `EQUIPE ${numero}`;

    identificationSection.classList.add("hidden");
    missionSection.classList.remove("hidden");

    acompanharEquipe(numero);
}

// Acompanhar atualizações do Firebase
function acompanharEquipe(numero) {
    const equipeRef = ref(database, `equipes/${numero}`);

    onValue(equipeRef, (snapshot) => {
        const dados = snapshot.val();

        if (!dados) return;

        atualizarCentral(dados);
    });
}

// Atualizar informações na tela
function atualizarCentral(dados) {
    if (!dossierList || !missionNotice) return;

    const dossieAtual = Number(dados.dossieAtual) || 0;

    const cards = dossierList.querySelectorAll(".dossier-card");

    cards.forEach((card, index) => {
        const numero = index + 1;
        const liberado = numero <= dossieAtual;

        card.classList.toggle("unlocked", liberado);

        const cadeado = card.querySelector(".dossier-lock");

        if (cadeado) {
            cadeado.textContent = liberado ? "LIBERADO" : "BLOQUEADO";
        }
    });

    if (dossieAtual === 0) {
        missionNotice.textContent =
            "Aguardando autorização da organização.";
    } else {
        missionNotice.textContent =
            `DOSSIÊ ${String(dossieAtual).padStart(3, "0")} LIBERADO. Consulte as instruções e inicie a investigação.`;
    }
}

// Recuperar equipe já identificada
const equipeSalva = localStorage.getItem("equipeSelecionada");

if (equipeSalva) {
    mostrarCentral(equipeSalva);
}
