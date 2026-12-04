
import {
    database,
    ref,
    onValue
} from "./firebase.js";

const teamGrid = document.getElementById("public-team-grid");

const statusNames = {
    aguardando: "AGUARDANDO",
    investigando: "EM INVESTIGAÇÃO",
    validacao: "AGUARDANDO VALIDAÇÃO",
    concluido: "CONCLUÍDO"
};

const dossierNames = {
    0: "Nenhum dossiê",
    1: "001 — A eleição que não deveria existir",
    2: "002 — O jornal censurado",
    3: "003 — O País em Revolta",
    4: "004 — Dossiê 004"
};

const teams = {};

// Receber dados de cada equipe
for (let numero = 1; numero <= 4; numero++) {
    const equipeRef = ref(database, `equipes/${numero}`);

    onValue(equipeRef, (snapshot) => {
        teams[numero] = snapshot.val() || {};
        renderizarEquipes();
    });
}

// Atualizar os cartões
function renderizarEquipes() {
    teamGrid.innerHTML = "";

    for (let numero = 1; numero <= 4; numero++) {
        const dados = teams[numero] || {};

        const status = dados.status || "aguardando";
        const dossie = Number(dados.dossieAtual) || 0;
        const pontuacao = Number(dados.pontuacao) || 0;
        const progresso = Math.min(100, (dossie / 4) * 100);

        const card = document.createElement("article");
        card.className = "public-team-card";

        const etiqueta = document.createElement("span");
        etiqueta.className = "record-label";
        etiqueta.textContent = `REGISTRO Nº 00${numero}`;

        const titulo = document.createElement("h3");
        titulo.textContent = `EQUIPE 0${numero}`;

        const statusText = document.createElement("span");
        statusText.className = `public-status status-${status}`;
        statusText.textContent = statusNames[status] || "AGUARDANDO";

        const dossierText = document.createElement("p");
        dossierText.className = "public-dossier";
        dossierText.textContent = dossierNames[dossie] || "Dossiê não identificado";

        const score = document.createElement("div");
        score.className = "public-score";
        score.textContent = `${pontuacao} PONTOS`;

        const progressInfo = document.createElement("div");
        progressInfo.className = "public-progress-info";

        const progressLabel = document.createElement("span");
        progressLabel.textContent = "ETAPAS REGISTRADAS";

        const progressValue = document.createElement("strong");
        progressValue.textContent = `${dossie}/4`;

        progressInfo.append(progressLabel, progressValue);

        const track = document.createElement("div");
        track.className = "public-progress-track";

        const fill = document.createElement("div");
        fill.className = "public-progress-fill";
        fill.style.width = `${progresso}%`;

        track.appendChild(fill);

        card.append(
            etiqueta,
            titulo,
            statusText,
            dossierText,
            score,
            progressInfo,
            track
        );

        teamGrid.appendChild(card);
    }

    atualizarResumo();
}

// Atualizar os números gerais
function atualizarResumo() {
    let ativas = 0;
    let concluidas = 0;

    Object.values(teams).forEach((dados) => {
        if (dados.status === "investigando" ||
            dados.status === "validacao") {
            ativas++;
        }

        if (dados.status === "concluido") {
            concluidas++;
        }
    });

    document.getElementById("active-teams").textContent =
        String(ativas).padStart(2, "0");

    document.getElementById("finished-teams").textContent =
        String(concluidas).padStart(2, "0");
}

// Acompanhar o estado geral do jogo
const jogoRef = ref(database, "jogo");

onValue(jogoRef, (snapshot) => {
    const jogo = snapshot.val() || {};

    const statusNames = {
        aguardando: "AGUARDANDO INÍCIO",
        em_andamento: "OPERAÇÃO EM ANDAMENTO",
        encerrado: "OPERAÇÃO ENCERRADA"
    };

    document.getElementById("public-status").textContent =
        statusNames[jogo.status] || "AGUARDANDO INÍCIO";

    atualizarCronometro(jogo);
});

// Cronômetro baseado no horário salvo no Firebase
let cronometroInterval = null;

function atualizarCronometro(jogo) {
    clearInterval(cronometroInterval);

    const timer = document.getElementById("public-timer");

    function atualizar() {
        if (!jogo.tempoInicio) {
            timer.textContent = "00:00:00";
            return;
        }

        const fim = jogo.tempoFim || Date.now();
        const segundos = Math.max(
            0,
            Math.floor((fim - jogo.tempoInicio) / 1000)
        );

        const horas = String(Math.floor(segundos / 3600)).padStart(2, "0");
        const minutos = String(Math.floor((segundos % 3600) / 60)).padStart(2, "0");
        const resto = String(segundos % 60).padStart(2, "0");

        timer.textContent = `${horas}:${minutos}:${resto}`;
    }

    atualizar();

    if (jogo.status === "em_andamento") {
        cronometroInterval = setInterval(atualizar, 1000);
    }
}

console.log("Painel de acompanhamento carregado!");
