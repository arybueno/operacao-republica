
import {
    database,
    ref,
    onValue
} from "./firebase.js";

const teamOptions = document.querySelectorAll(".team-option");
const selectionMessage = document.getElementById("selection-message");
const enterButton = document.getElementById("enter-button");

const identificationSection = document.getElementById("identification-section");
const missionSection = document.getElementById("mission-section");
const currentTeam = document.getElementById("current-team");

const missionNotice = document.querySelector(".mission-notice");
const dossierList = document.querySelector(".dossier-list");
const missionInstructions = document.getElementById("mission-instructions");

// Elementos das instruções
const currentDossierNumber = document.getElementById("current-dossier-number");
const dossierTitle = document.getElementById("dossier-title");
const dossierMission = document.getElementById("dossier-mission");
const dossierTasks = document.getElementById("dossier-tasks");
const dossierMaterials = document.getElementById("dossier-materials");
const dossierDelivery = document.getElementById("dossier-delivery");
const dossierWarning = document.getElementById("dossier-warning");

let selectedTeam = null;

// Instruções dos dossiês
const dossies = {
    1: {
        title: "A eleição que não deveria existir",
        mission: "Os registros eleitorais de Santa Aurora apresentam informações que não parecem combinar. Sua equipe deverá investigar os documentos e descobrir o que aconteceu naquela eleição.",
        tasks: "Examine os registros disponíveis. Compare as informações, procure divergências e reúna evidências que ajudem a explicar a irregularidade.",
        materials: "Registros eleitorais e demais documentos entregues pela organização.",
        delivery: "Apresente qual irregularidade foi encontrada, indique as evidências que sustentam sua conclusão e informe o código descoberto.",
        warning: "Não tire conclusões com base em apenas um documento. As informações precisam ser comparadas."
    },

    2: {
        title: "O jornal censurado",
        mission: "Uma matéria publicada em Santa Aurora, em 1927, foi interrompida e teve partes retiradas. Sua equipe precisa reconstruir as informações e descobrir quem esteve por trás da censura.",
        tasks: "Analise os fragmentos do jornal, examine a carta e o recorte disponíveis e procure relações entre as informações. Utilize os materiais entregues para reconstruir o que foi ocultado.",
        materials: "Fragmentos de jornal, carta, recorte e outros materiais de investigação.",
        delivery: "Informe quem foi responsável pela censura e explique quais evidências levaram sua equipe a essa conclusão.",
        warning: "Os documentos podem apresentar informações incompletas. Observe os detalhes antes de montar sua conclusão."
    },

    3: {
        title: "O País em Revolta",
        mission: "Durante a Primeira República, diferentes regiões do Brasil foram marcadas por conflitos e movimentos sociais. Sua equipe deverá investigar os registros e descobrir a quais acontecimentos eles se referem.",
        tasks: "Leia os relatos, observe os registros fotográficos, analise os recortes de jornal e examine as fichas de reivindicações. Agrupe os documentos que parecem pertencer ao mesmo acontecimento.",
        materials: "Relatos de testemunhas, registros fotográficos, recortes de jornal e fichas de reivindicações.",
        delivery: "Identifique os movimentos representados nos documentos, associe cada conjunto de evidências ao acontecimento correspondente e justifique suas escolhas.",
        warning: "Não confunda acontecimentos diferentes. Cada documento deve ser relacionado ao contexto histórico correto."
    }
};

// Etapas do Dossiê 004
const etapasDossie004 = {
    1: {
        title: "A mistura perfeita",
        mission: "O acordo político que sustentava parte do poder na República Velha dependia de alianças e interesses. Sua equipe recebeu peças que precisam ser organizadas para revelar como essa relação funcionava.",
        tasks: "Observe o tabuleiro e as peças recebidas. Analise as informações de cada uma e organize-as nos espaços correspondentes. Nem todas as peças representam a mesma relação política.",
        materials: "Tabuleiro de investigação e conjunto de peças.",
        delivery: "Chame a organização para conferir a montagem antes de avançar.",
        warning: "Leia todas as peças antes de posicioná-las. Uma informação isolada pode levar a uma interpretação equivocada."
    },

    2: {
        title: "A xícara da vez",
        mission: "A sucessão presidencial de 1930 provocou uma crise entre grupos políticos. Sua equipe deverá investigar os interesses envolvidos na escolha do próximo presidente.",
        tasks: "Analise o tabuleiro e as fichas recebidas. Observe os cargos, os nomes e as relações políticas apresentadas. Quando a organização liberar o próximo material, utilize-o para continuar a investigação.",
        materials: "Tabuleiro de sucessão, fichas de personagens e documento lacrado entregue pela organização.",
        delivery: "Apresente a organização montada e explique o que as informações revelam sobre a disputa pela sucessão presidencial.",
        warning: "Não abra o envelope lacrado antes da autorização da organização."
    },

    3: {
        title: "Cronologia e senha",
        mission: "A crise política chegou a um ponto de ruptura. Agora, sua equipe precisa reconstruir a sequência dos acontecimentos que marcaram o fim da Primeira República.",
        tasks: "Analise as fichas cronológicas e organize os acontecimentos na sequência histórica correta. Depois, observe o resultado da organização.",
        materials: "Fichas com acontecimentos históricos e datas.",
        delivery: "Apresente a sequência organizada e informe a senha encontrada à organização.",
        warning: "A ordem dos acontecimentos importa. Considere as datas e as relações entre os fatos."
    }
};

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
    currentTeam.textContent = `EQUIPE ${numero}`;

    identificationSection.classList.add("hidden");
    missionSection.classList.remove("hidden");

    // Não mostrar a lista com todos os dossiês
    if (dossierList) {
        dossierList.classList.add("hidden");
    }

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

const leaveTeamButton = document.getElementById("leave-team-button");

// Atualizar informações na tela
function atualizarCentral(dados) {
    const dossieAtual = Number(dados.dossieAtual) || 0;

    if (dossieAtual === 0) {
        missionNotice.textContent =
            "Aguardando autorização da organização.";

        missionInstructions.classList.add("hidden");
        return;
    }

    let instrucoes;

    if (dossieAtual === 4) {
        // A etapa será controlada pela organização
        const etapa = Number(dados.etapaDossie004) || 1;
        instrucoes = etapasDossie004[etapa];
    } else {
        instrucoes = dossies[dossieAtual];
    }

    if (!instrucoes) {
        missionNotice.textContent =
            "Aguardando atualização da organização.";

        missionInstructions.classList.add("hidden");
        return;
    }

    missionNotice.textContent =
        `DOSSIÊ ${String(dossieAtual).padStart(3, "0")} LIBERADO.`;

    currentDossierNumber.textContent =
        dossieAtual === 4
            ? `DOSSIÊ 004 — ETAPA ${dados.etapaDossie004 || 1}`
            : `DOSSIÊ ${String(dossieAtual).padStart(3, "0")}`;

    dossierTitle.textContent = instrucoes.title;
    dossierMission.textContent = instrucoes.mission;
    dossierTasks.textContent = instrucoes.tasks;
    dossierMaterials.textContent = instrucoes.materials;
    dossierDelivery.textContent = instrucoes.delivery;
    dossierWarning.textContent = instrucoes.warning;

    missionInstructions.classList.remove("hidden");
}

// Recuperar equipe já identificada
const equipeSalva = localStorage.getItem("equipeSelecionada");

// Sair da equipe
leaveTeamButton.addEventListener("click", () => {
    localStorage.removeItem("equipeSelecionada");

    selectedTeam = null;

    missionSection.classList.add("hidden");
    identificationSection.classList.remove("hidden");

    teamOptions.forEach((option) => {
        option.classList.remove("selected");
    });

    selectionMessage.textContent = "SELECIONE SUA EQUIPE.";
    enterButton.disabled = true;
});

if (equipeSalva) {
    mostrarCentral(equipeSalva);
}
