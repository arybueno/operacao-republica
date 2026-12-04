
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
    getDatabase,
    ref,
    set,
    get,
    onValue,
    update
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyAWxNzDDeeorRo_8KMdUsbxgGDzDbnfe1A",
    authDomain: "operacao-republica.firebaseapp.com",
    databaseURL: "https://operacao-republica-default-rtdb.firebaseio.com",
    projectId: "operacao-republica",
    storageBucket: "operacao-republica.firebasestorage.app",
    messagingSenderId: "153976473222",
    appId: "1:153976473222:web:470634609a1412ba4cf307"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Cria a estrutura inicial sem sobrescrever dados existentes
async function inicializarJogo() {
    const jogoRef = ref(database, "jogo");
    const jogoSnapshot = await get(jogoRef);

    if (!jogoSnapshot.exists()) {
        await set(jogoRef, {
            status: "aguardando",
            tempoInicio: null,
            tempoFim: null
        });
    }

    for (let numero = 1; numero <= 4; numero++) {
        const equipeRef = ref(database, `equipes/${numero}`);
        const equipeSnapshot = await get(equipeRef);

        if (!equipeSnapshot.exists()) {
            await set(equipeRef, {
                dossieAtual: 0,
                progresso: 0,
                status: "aguardando",
                dicaLiberada: false
            });
        }
    }

    console.log("Estrutura do jogo criada ou já existente!");
}

export {
    app,
    database,
    ref,
    set,
    get,
    onValue,
    update,
    inicializarJogo
};

console.log("Firebase conectado!");
