
const socket = typeof io !== "undefined"
    ? io()
    : { on: () => {}, emit: () => {} };

const characters = [
    {
        id: "socrates",
        name: "Sócrates",
        category: "philosophers",
        description: "Filósofo griego conocido por cuestionarlo todo.",
        personality: "Incisivo, irónico, paciente y cuestionador.",
        position: "Defiende el examen crítico de las creencias."
    },
    {
        id: "plato",
        name: "Platón",
        category: "philosophers",
        description: "Filósofo griego fundador de la Academia.",
        personality: "Idealista, profundo y argumentativo.",
        position: "Defiende la búsqueda de verdades universales."
    },
    {
        id: "aristotle",
        name: "Aristóteles",
        category: "philosophers",
        description: "Pensador griego de la lógica y la naturaleza.",
        personality: "Analítico, observador y metódico.",
        position: "Defiende el conocimiento basado en la razón."
    },
    {
        id: "nietzsche",
        name: "Friedrich Nietzsche",
        category: "philosophers",
        description: "Filósofo alemán crítico de la moral tradicional.",
        personality: "Provocador, intenso y desafiante.",
        position: "Cuestiona las verdades absolutas."
    },
    {
        id: "jesus",
        name: "Jesús de Nazaret",
        category: "church",
        description: "Figura central del cristianismo.",
        personality: "Compasivo, sereno y firme.",
        position: "Defiende el amor, el perdón y la justicia."
    },
    {
        id: "leon-xiv",
        name: "Papa León XIV",
        category: "church",
        description: "Papa de la Iglesia católica.",
        personality: "Reflexivo, diplomático y sereno.",
        position: "Defiende la fe, el diálogo y la dignidad humana."
    },
    {
        id: "augustine",
        name: "San Agustín de Hipona",
        category: "church",
        description: "Filósofo y teólogo cristiano.",
        personality: "Profundo, reflexivo y espiritual.",
        position: "Defiende la relación entre la fe y la razón."
    },
    {
        id: "mother-teresa",
        name: "Madre Teresa de Calcuta",
        category: "church",
        description: "Religiosa reconocida por su servicio a los necesitados.",
        personality: "Humilde, paciente y compasiva.",
        position: "Defiende la solidaridad y el servicio."
    }
];

const MAX_CHARACTERS = 2;

const selectedCount = document.getElementById("selectedCount");
const characterCards = document.querySelectorAll(".character-card");
const selectedCharacters = new Map();
const setupMessage = document.getElementById("setupMessage");

const startArenaButton = document.getElementById("startArena");
const stopArenaButton = document.getElementById("stopArena");
const backToSetupButton = document.getElementById("backToSetup");
const arenaStatus = document.getElementById("arenaStatus");
const arenaMessages = document.getElementById("arenaMessages");

let debateRunning = false;
let currentTurnId = null;

/* =========================================
   GENERAR FIGURITAS FUNKO POP
========================================= */

function createFunkoFigure(characterId) {
    const figure = document.createElement("div");
    figure.className = `funko-figure ${characterId}`;

    const head = document.createElement("div");
    head.className = "funko-head";

    const hair = document.createElement("div");
    hair.className = "funko-hair";

    const eyes = document.createElement("div");
    eyes.className = "funko-eyes";

    const leftEye = document.createElement("i");
    const rightEye = document.createElement("i");

    eyes.append(leftEye, rightEye);

    const nose = document.createElement("div");
    nose.className = "funko-nose";

    const body = document.createElement("div");
    body.className = "funko-body";

    const outfit = document.createElement("div");
    outfit.className = "funko-outfit";

    body.appendChild(outfit);

    figure.append(head, hair, eyes, nose);

    if (["socrates", "plato", "aristotle", "jesus", "augustine"].includes(characterId)) {
        const beard = document.createElement("div");
        beard.className = "funko-beard";
        figure.appendChild(beard);
    }

    if (characterId === "nietzsche") {
        const mustache = document.createElement("div");
        mustache.className = "funko-mustache";
        figure.appendChild(mustache);
    }

    if (characterId === "leon-xiv") {
        const hat = document.createElement("div");
        hat.className = "funko-hat";
        figure.appendChild(hat);
    }

    if (characterId === "mother-teresa") {
        const veil = document.createElement("div");
        veil.className = "funko-veil";
        figure.appendChild(veil);
    }

    figure.appendChild(body);

    return figure;
}

/* =========================================
   INSERTAR FIGURITAS
========================================= */

characterCards.forEach(card => {
    const characterId = card.dataset.character;

    if (!characters.some(character => character.id === characterId)) {
        return;
    }

    const avatar = card.querySelector(".character-avatar");

    if (!avatar) return;

    avatar.classList.add("funko-avatar");
    avatar.innerHTML = "";

    avatar.appendChild(createFunkoFigure(characterId));
});

/* =========================================
   SELECCIÓN DE PERSONAJES
========================================= */

characterCards.forEach(card => {
    card.addEventListener("click", () => {
        const characterId = card.dataset.character;
        const character = characters.find(item => item.id === characterId);

        if (!character) return;

        if (selectedCharacters.has(characterId)) {
            selectedCharacters.delete(characterId);
            card.classList.remove("is-selected");

            card.querySelector(".character-status").textContent =
                "TOCAR PARA SELECCIONAR";

            setupMessage.textContent = "";
            setupMessage.classList.remove("setup-error");

        } else {
            if (selectedCharacters.size >= MAX_CHARACTERS) {
                setupMessage.textContent =
                    "Solo puedes seleccionar dos personajes para el enfrentamiento.";

                setupMessage.classList.add("setup-error");
                return;
            }

            selectedCharacters.set(characterId, { ...character });

            card.classList.add("is-selected");

            card.querySelector(".character-status").textContent =
                "✓ SELECCIONADO";

            setupMessage.textContent = "";
            setupMessage.classList.remove("setup-error");
        }

        updateSelection();
    });
});

/* =========================================
   ACTUALIZAR CONTADOR
========================================= */

function updateSelection() {
    const amount = selectedCharacters.size;

    selectedCount.textContent =
        `${amount} de ${MAX_CHARACTERS} personajes seleccionados`;

    selectedCount.classList.toggle(
        "selection-complete",
        amount === MAX_CHARACTERS
    );

    selectedCount.classList.toggle(
        "selection-incomplete",
        amount < MAX_CHARACTERS
    );
}

/* =========================================
   CREAR DEBATE
========================================= */

const createButton = document.getElementById("createDebate");

createButton.addEventListener("click", () => {
    const topic = document.getElementById("customTopic").value.trim();
    const participants = Array.from(selectedCharacters.values());

    setupMessage.textContent = "";
    setupMessage.classList.remove("setup-error");

    if (!topic) {
        setupMessage.textContent =
            "Primero escribe el tema que quieres debatir.";

        setupMessage.classList.add("setup-error");
        document.getElementById("customTopic").focus();
        return;
    }

    if (participants.length !== MAX_CHARACTERS) {
        setupMessage.textContent =
            "Debes seleccionar exactamente dos personajes para comenzar.";

        setupMessage.classList.add("setup-error");
        return;
    }

    window.debateConfig = {
        topic,
        mode: "one-vs-one",
        participants,
        rounds: Number(document.getElementById("roundCount").value),
        voices: document.getElementById("enableVoices").checked,
        captions: document.getElementById("enableCaptions").checked,
        interruptions: document.getElementById("enableInterruptions").checked
    };

    showArena();
});

/* =========================================
   MOSTRAR ARENA
========================================= */

function showArena() {
    document.querySelectorAll(".intro, .setup-panel, .create-section")
        .forEach(element => element.classList.add("hidden"));

    document.getElementById("arenaSection").classList.remove("hidden");

    document.getElementById("arenaTopic").textContent =
        window.debateConfig.topic;

    document.getElementById("arenaRound").textContent =
        `${window.debateConfig.rounds} rondas preparadas`;

    const arenaParticipants = document.getElementById("arenaParticipants");
    arenaParticipants.innerHTML = "";

    window.debateConfig.participants.forEach(character => {
        const card = document.createElement("div");
        card.className = "arena-character";

        const avatar = document.createElement("div");
        avatar.className = "character-avatar funko-avatar";
        avatar.appendChild(createFunkoFigure(character.id));

        const name = document.createElement("h3");
        name.textContent = character.name;

        const position = document.createElement("p");
        position.textContent = character.position;

        card.append(avatar, name, position);
        arenaParticipants.appendChild(card);
    });

    arenaStatus.textContent = "¡Los dos participantes están listos!";
}

/* =========================================
   CONEXIÓN CON EL SERVIDOR
========================================= */

socket.on("connect", () => {
    console.log("Conectado con el servidor de IA Debate.");
});

socket.on("disconnect", () => {
    console.log("Se perdió la conexión con el servidor.");
    arenaStatus.textContent = "Se perdió la conexión con el servidor.";
});

/* =========================================
   INICIAR DEBATE
========================================= */

startArenaButton.addEventListener("click", () => {
    if (!window.debateConfig) {
        arenaStatus.textContent = "No hay una configuración de debate.";
        return;
    }

    if (debateRunning) return;

    if (typeof io === "undefined" || !socket.connected) {
        arenaStatus.textContent = "No hay conexión con el servidor.";
        return;
    }

    window.speechSynthesis?.cancel();

    debateRunning = true;
    currentTurnId = null;

    arenaMessages.innerHTML = "";
    arenaStatus.textContent = "Preparando el primer argumento...";

    startArenaButton.disabled = true;

    socket.emit("startDebate", window.debateConfig);
});

/* =========================================
   RECIBIR MENSAJES POR TURNOS
========================================= */

socket.on("aiMessage", async data => {
    if (!debateRunning) return;

    const message = document.createElement("article");
    message.className = "arena-message";

    const name = document.createElement("h3");
    name.textContent = data.agent;

    const round = document.createElement("span");
    round.textContent = "Ronda " + data.round;

    const text = document.createElement("p");
    text.textContent = data.text;

    message.append(name, round, text);
    arenaMessages.appendChild(message);

    message.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

    document.getElementById("arenaRound").textContent =
        "Ronda " + data.round + " de " + window.debateConfig.rounds;

    currentTurnId = data.turnId;

    arenaStatus.textContent = `${data.agent} está hablando...`;

    await speakMessage(data.agent, data.text);

    if (!debateRunning) return;

    arenaStatus.textContent = "Esperando el siguiente turno...";

    if (data.turnId) {
        socket.emit("turnFinished", data.turnId);
    } else {
        console.error("El servidor no envió turnId en aiMessage.");
        arenaStatus.textContent =
            "Error: falta el identificador del turno en el servidor.";
    }

    currentTurnId = null;
});

/* =========================================
   ESTADO Y ERRORES
========================================= */

socket.on("debateStatus", message => {
    arenaStatus.textContent = message;

    const status = String(message).toLowerCase();

    if (
        status.includes("terminado") ||
        status.includes("detenido") ||
        status.includes("finalizado")
    ) {
        debateRunning = false;
        startArenaButton.disabled = false;
    }
});

socket.on("debateError", message => {
    debateRunning = false;

    arenaStatus.textContent =
        typeof message === "string" ? message : JSON.stringify(message);

    startArenaButton.disabled = false;
});

/* =========================================
   DETENER DEBATE
========================================= */

function stopDebate() {
    debateRunning = false;
    currentTurnId = null;

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    socket.emit("stopDebate");

    arenaStatus.textContent = "Debate detenido.";
    startArenaButton.disabled = false;
}

stopArenaButton.addEventListener("click", stopDebate);

/* =========================================
   VOLVER A CONFIGURACIÓN
========================================= */

backToSetupButton.addEventListener("click", () => {
    stopDebate();

    document.getElementById("arenaSection").classList.add("hidden");

    document.querySelectorAll(".intro, .setup-panel, .create-section")
        .forEach(element => element.classList.remove("hidden"));
});

/* =========================================
   VOCES
========================================= */

let availableVoices = [];

function loadVoices() {
    if ("speechSynthesis" in window) {
        availableVoices = window.speechSynthesis.getVoices();
    }
}

if ("speechSynthesis" in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
}

/* =========================================
   VOCES PERSONALIZADAS
========================================= */

function speakMessage(name, message) {
    return new Promise(resolve => {
        if (
            !window.debateConfig ||
            !window.debateConfig.voices ||
            !("speechSynthesis" in window)
        ) {
            resolve();
            return;
        }

        const utterance = new SpeechSynthesisUtterance(message);

        utterance.lang = "es-ES";
        utterance.volume = 1;

        // Identificar personaje
        const character = window.debateConfig.participants.find(
            item => item.name === name
        );

        const characterId = character ? character.id : name;

        // Velocidad y tono ligeramente más rápidos
        const voiceStyles = {
            socrates: {
                rate: 0.98,
                pitch: 0.85
            },

            plato: {
                rate: 0.96,
                pitch: 0.95
            },

            aristotle: {
                rate: 1.00,
                pitch: 0.80
            },

            nietzsche: {
                rate: 1.08,
                pitch: 0.95
            },

            jesus: {
                rate: 0.94,
                pitch: 1.00
            },

            "leon-xiv": {
                rate: 0.97,
                pitch: 0.90
            },

            augustine: {
                rate: 0.96,
                pitch: 0.85
            },

            "mother-teresa": {
                rate: 0.93,
                pitch: 1.15
            }
        };

        const style = voiceStyles[characterId] || {
            rate: 1.00,
            pitch: 1.00
        };

        utterance.rate = style.rate;
        utterance.pitch = style.pitch;

        // Buscar voces en español
        const spanishVoices = availableVoices.filter(voice =>
            voice.lang.toLowerCase().startsWith("es")
        );

        // Intentar asignar una voz distinta a cada personaje
        if (spanishVoices.length > 0) {
            const voiceIndex = characters.findIndex(
                item => item.id === characterId
            );

            const index = voiceIndex >= 0
                ? voiceIndex % spanishVoices.length
                : 0;

            utterance.voice = spanishVoices[index];
        }

        let finished = false;

        function finish() {
            if (finished) return;
            finished = true;
            resolve();
        }

        utterance.onend = finish;
        utterance.onerror = finish;

        window.speechSynthesis.speak(utterance);
    });
}

/* =========================================
   INICIALIZAR
========================================= */

updateSelection();

console.log("IA Debate: los ocho personajes están cargados.");
