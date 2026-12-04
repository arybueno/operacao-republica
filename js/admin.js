
import {
    database,
    ref,
    onValue,
    update
} from "./firebase.js";

const saveMessage = document.getElementById("save-message");

// Nomes dos status para exibição
const statusNames = {
    aguardando: "AGUARDANDO",
    investigando: "EM INVESTIGAÇÃO",
    validacao: "AGUARDANDO VALIDAÇÃO",
    concluido: "CONCLUÍDO"
};

// Carregar os dados das quatro equipes em tempo real
for (let numero = 1; numero <= 4; numero++) {
    const equipeRef = ref(database, `equipes/${numero}`);

    onValue(equipeRef, (snapshot) => {
        const dados = snapshot.val();

        if (!dados) return;

        document.getElementById(`dossier-${numero}`).value =
            dados.dossieAtual ?? 0;

        document.getElementById(`status-${numero}`).value =
            dados.status ?? "aguardando";

        document.getElementById(`points-${numero}`).value =
            dados.pontuacao ?? 0;

        document.getElementById(`clues-${numero}`).value =
            dados.pistasUsadas ?? 0;

        document.getElementById(`errors-${numero}`).value =
            dados.respostasErradas ?? 0;

        document.getElementById(`notes-${numero}`).value =
            dados.observacoes ?? "";

        document.getElementById(`status-label-${numero}`).textContent =
            statusNames[dados.status] ?? "AGUARDANDO";
    });
}

// Salvar registro de cada equipe
document.querySelectorAll(".save-record").forEach((button) => {
    button.addEventListener("click", async () => {
        const numero = button.dataset.team;

        const dossie = Number(
            document.getElementById(`dossier-${numero}`).value
        );

        const status =
            document.getElementById(`status-${numero}`).value;

        const pontuacao = Number(
            document.getElementById(`points-${numero}`).value
        );

        const pistas = Number(
            document.getElementById(`clues-${numero}`).value
        );

        const erros = Number(
            document.getElementById(`errors-${numero}`).value
        );

        const observacoes =
            document.getElementById(`notes-${numero}`).value;

        if (
            !Number.isInteger(pontuacao) || pontuacao < 0 ||
            !Number.isInteger(pistas) || pistas < 0 ||
            !Number.isInteger(erros) || erros < 0
        ) {
            alert("Use números inteiros iguais ou maiores que zero.");
            return;
        }

        try {
            const equipeRef = ref(database, `equipes/${numero}`);

            await update(equipeRef, {
                dossieAtual: dossie,
                status: status,
                pontuacao: pontuacao,
                pistasUsadas: pistas,
                respostasErradas: erros,
                observacoes: observacoes
            });

            saveMessage.textContent =
                `REGISTRO DA EQUIPE ${numero} ATUALIZADO COM SUCESSO.`;

            saveMessage.classList.add("visible");

        } catch (erro) {
            console.error("Erro ao salvar equipe:", erro);

            saveMessage.textContent =
                "ERRO AO SALVAR. VERIFIQUE A CONEXÃO COM O FIREBASE.";

            saveMessage.classList.add("visible");
        }
    });
});

// Acompanhar o estado geral do jogo
const jogoRef = ref(database, "jogo");

onValue(jogoRef, (snapshot) => {
    const jogo = snapshot.val();

    if (!jogo) return;

    const statusGeral = {
        aguardando: "AGUARDANDO INÍCIO",
        em_andamento: "OPERAÇÃO EM ANDAMENTO",
        encerrado: "OPERAÇÃO ENCERRADA"
    };

    document.getElementById("admin-status").textContent =
        statusGeral[jogo.status] ?? "AGUARDANDO INÍCIO";
});
atualizarCronometroAdmin(jogo);

// Iniciar operação
document.getElementById("start-button").addEventListener("click", async () => {
    const confirmar = confirm("Deseja iniciar a Operação República?");

    if (!confirmar) return;

    try {
        await update(jogoRef, {
            status: "em_andamento",
            tempoInicio: Date.now(),
            tempoFim: null
        });

        saveMessage.textContent = "OPERAÇÃO INICIADA.";
        saveMessage.classList.add("visible");

    } catch (erro) {
        console.error(erro);
        alert("Não foi possível iniciar a operação.");
    }
});

// Encerrar operação
document.getElementById("finish-button").addEventListener("click", async () => {
    const confirmar = confirm("Deseja encerrar a Operação República?");

    if (!confirmar) return;

    try {
        await update(jogoRef, {
            status: "encerrado",
            tempoFim: Date.now()
        });

        saveMessage.textContent = "OPERAÇÃO ENCERRADA.";
        saveMessage.classList.add("visible");

    } catch (erro) {
        console.error(erro);
        alert("Não foi possível encerrar a operação.");
    }
});

console.log("Central administrativa carregada!");

// CRONÔMETRO DA CENTRAL ADMINISTRATIVA

let adminTimerInterval = null;

function atualizarCronometroAdmin(jogo) {
    clearInterval(adminTimerInterval);

    const timer = document.getElementById("admin-timer");
    const description = document.getElementById("timer-description");

    function atualizar() {
        if (!jogo.tempoInicio) {
            timer.textContent = "00:00:00";
            description.textContent = "Aguardando início da operação";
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

        if (jogo.status === "em_andamento") {
            description.textContent = "Operação em andamento";
        } else if (jogo.status === "encerrado") {
            description.textContent = "Operação encerrada";
        }
    }

    atualizar();

    if (jogo.status === "em_andamento") {
        adminTimerInterval = setInterval(atualizar, 1000);
    }
}
