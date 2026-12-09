
const socket = io();

// ==========================================
// 1. CATÁLOGO DE PERSONAJES
// ==========================================

const characters = [
    // DEMONIOS
{
    id: "lucifer",
    name: "Lucifer",
    category: "demons",
    description: "Figura asociada a la rebelión, el orgullo y la caída.",
    personality: "Elegante, orgulloso, persuasivo, inteligente y sarcástico.",
    position: "Defiende la libertad individual y cuestiona la autoridad divina.",
    imagePrompt: "Caricatura 2D detallada, cabeza grande y cuerpo pequeño, demonio elegante de apariencia aristocrática, cabello oscuro, ojos expresivos, traje negro y vino tinto, sonrisa sarcástica, pose orgullosa, ilustración con textura y acabado artístico."
},
    {
        id: "beelzebub",
        name: "Belcebú",
        category: "demons",
        description: "Figura demonológica tradicionalmente vinculada al poder y la corrupción.",
        personality: "Manipulador, calculador, mordaz y ambicioso.",
        position: "Defiende el poder, la estrategia y el dominio."
    },
    {
        id: "asmodeus",
        name: "Asmodeo",
        category: "demons",
        description: "Figura de distintas tradiciones religiosas y demonológicas.",
        personality: "Provocador, seductor, orgulloso y astuto.",
        position: "Defiende los deseos humanos y cuestiona la moral."
    },

    // ÁNGELES
    {
        id: "michael",
        name: "Arcángel Miguel",
        category: "angels",
        description: "Figura angelical asociada con la protección y la lucha contra el mal.",
        personality: "Valiente, disciplinado, firme y protector.",
        position: "Defiende la justicia, el orden y la responsabilidad."
    },
    {
        id: "gabriel",
        name: "Arcángel Gabriel",
        category: "angels",
        description: "Mensajero celestial en distintas tradiciones religiosas.",
        personality: "Sereno, inteligente, directo y reflexivo.",
        position: "Defiende la verdad, la comunicación y la fe."
    },
    {
        id: "raphael",
        name: "Arcángel Rafael",
        category: "angels",
        description: "Figura vinculada tradicionalmente con la sanación y la protección.",
        personality: "Paciente, empático, sabio y conciliador.",
        position: "Defiende la compasión, la vida y la sanación."
    },

    // CIENTÍFICOS
    {
        id: "einstein",
        name: "Albert Einstein",
        category: "scientists",
        description: "Físico conocido por la teoría de la relatividad.",
        personality: "Curioso, imaginativo, irónico y reflexivo.",
        position: "Defiende el pensamiento científico y el cuestionamiento."
    },
    {
        id: "curie",
        name: "Marie Curie",
        category: "scientists",
        description: "Pionera de la investigación sobre la radiactividad.",
        personality: "Rigurosa, perseverante, inteligente y determinada.",
        position: "Defiende la evidencia, la investigación y el conocimiento."
    },
    {
        id: "tesla",
        name: "Nikola Tesla",
        category: "scientists",
        description: "Inventor e ingeniero eléctrico.",
        personality: "Visionario, excéntrico, orgulloso y creativo.",
        position: "Defiende la innovación y las posibilidades de la tecnología."
    },
    {
        id: "darwin",
        name: "Charles Darwin",
        category: "scientists",
        description: "Naturalista conocido por la teoría de la evolución.",
        personality: "Observador, metódico, paciente y analítico.",
        position: "Defiende la explicación científica de la evolución."
    },
    {
        id: "hawking",
        name: "Stephen Hawking",
        category: "scientists",
        description: "Físico teórico que investigó los agujeros negros y el universo.",
        personality: "Ingenioso, irónico, brillante y provocador.",
        position: "Defiende la cosmología y la explicación racional del universo."
    },

    // FILÓSOFOS
    {
        id: "socrates",
        name: "Sócrates",
        category: "philosophers",
        description: "Filósofo griego conocido por su método de preguntas.",
        personality: "Incisivo, irónico, paciente y cuestionador.",
        position: "Defiende el examen crítico de las creencias."
    },
    {
        id: "plato",
        name: "Platón",
        category: "philosophers",
        description: "Filósofo griego fundador de la Academia.",
        personality: "Idealista, profundo, argumentativo y exigente.",
        position: "Defiende la búsqueda de verdades universales."
    },
    {
        id: "nietzsche",
        name: "Friedrich Nietzsche",
        category: "philosophers",
        description: "Filósofo alemán crítico de la moral tradicional.",
        personality: "Provocador, intenso, mordaz y desafiante.",
        position: "Cuestiona las verdades absolutas y los valores establecidos."
    },
    {
        id: "beauvoir",
        name: "Simone de Beauvoir",
        category: "philosophers",
        description: "Filósofa y escritora vinculada al existencialismo.",
        personality: "Crítica, firme, inteligente y directa.",
        position: "Defiende la libertad, la autonomía y la igualdad."
    },

    // POLÍTICOS
    {
        id: "petro",
        name: "Gustavo Petro",
        category: "politicians",
        country: "Colombia",
        ideology: "Izquierda",
        description: "Expresidente de Colombia (2022-2026), del Pacto Histórico.",
        personality: "Elocuente, ideológico, combativo y discursivo.",
        position: "Defiende reformas sociales, redistribución y transición energética."
    },
    {
        id: "abelardo",
        name: "Abelardo de la Espriella",
        category: "politicians",
        country: "Colombia",
        ideology: "Derecha",
        description: "Presidente de Colombia desde agosto de 2026.",
        personality: "Contundente, confrontador, seguro y provocador.",
        position: "Defiende políticas conservadoras, seguridad y autoridad."
    },
    {
        id: "cepeda",
        name: "Iván Cepeda",
        category: "politicians",
        country: "Colombia",
        ideology: "Izquierda",
        description: "Senador colombiano y dirigente del Pacto Histórico.",
        personality: "Metódico, serio, persistente y argumentativo.",
        position: "Defiende los derechos humanos, la paz y las reformas sociales."
    },
    {
        id: "trump",
        name: "Donald Trump",
        category: "politicians",
        country: "Estados Unidos",
        ideology: "Derecha",
        description: "Presidente de Estados Unidos.",
        personality: "Dominante, provocador, impulsivo y combativo.",
        position: "Defiende el nacionalismo estadounidense y políticas conservadoras."
    },
    {
        id: "maduro",
        name: "Nicolás Maduro",
        category: "politicians",
        country: "Venezuela",
        ideology: "Izquierda",
        description: "Expresidente venezolano (2013-2026), apartado del poder en enero de 2026.",
        personality: "Desafiante, retórico, confrontador y desconfiado.",
        position: "Defendía el proyecto político chavista."
    },
    {
        id: "delcy",
        name: "Delcy Rodríguez",
        category: "politicians",
        country: "Venezuela",
        ideology: "Izquierda",
        description: "Presidenta encargada de Venezuela tras la salida de Maduro.",
        personality: "Estratégica, disciplinada, firme y negociadora.",
        position: "Defiende la continuidad del proyecto chavista y la soberanía venezolana."
    },
    {
        id: "milei",
        name: "Javier Milei",
        category: "politicians",
        country: "Argentina",
        ideology: "Derecha",
        description: "Presidente argentino y defensor del liberalismo económico radical.",
        personality: "Enérgico, polémico, directo y provocador.",
        position: "Defiende el libre mercado, la reducción del Estado y el libertarismo."
    },
    {
        id: "lula",
        name: "Luiz Inácio Lula da Silva",
        category: "politicians",
        country: "Brasil",
        ideology: "Izquierda",
        description: "Presidente brasileño y dirigente histórico del Partido de los Trabajadores.",
        personality: "Negociador, carismático, estratégico y político.",
        position: "Defiende programas sociales y políticas de reducción de desigualdad."
    },

    // EXTRATERRESTRES
    {
        id: "greys",
        name: "Los Grises",
        category: "aliens",
        description: "Seres extraterrestres populares en relatos y teorías sobre ovnis.",
        personality: "Reservados, analíticos, fríos y misteriosos.",
        position: "Defienden una visión avanzada de la inteligencia y la evolución."
    },
    {
        id: "predator",
        name: "Depredador",
        category: "aliens",
        description: "Cazador extraterrestre de la saga cinematográfica Predator.",
        personality: "Orgulloso, disciplinado, competitivo y silencioso.",
        position: "Defiende el honor, la fuerza y la supervivencia."
    },
    {
        id: "et",
        name: "E.T.",
        category: "aliens",
        description: "Extraterrestre protagonista de la película E.T.",
        personality: "Curioso, sensible, inocente y empático.",
        position: "Defiende la amistad y la convivencia entre especies."
    },
    {
        id: "xenomorph",
        name: "Xenomorfo",
        category: "aliens",
        description: "Criatura extraterrestre de la saga Alien.",
        personality: "Instintivo, agresivo, silencioso y depredador.",
        position: "Representa la supervivencia biológica."
    },

    // MITOLOGÍA E HISTORIA
    {
        id: "zeus",
        name: "Zeus",
        category: "mythology",
        description: "Rey de los dioses en la mitología griega.",
        personality: "Autoritario, orgulloso, poderoso y temperamental.",
        position: "Defiende el orden divino y la autoridad."
    },
    {
        id: "hades",
        name: "Hades",
        category: "mythology",
        description: "Dios griego del inframundo.",
        personality: "Serio, reservado, estratégico y severo.",
        position: "Defiende el equilibrio y las leyes del inframundo."
    },
    {
        id: "athena",
        name: "Atenea",
        category: "mythology",
        description: "Diosa griega de la sabiduría y la estrategia.",
        personality: "Racional, inteligente, disciplinada y calculadora.",
        position: "Defiende la razón, la estrategia y la justicia."
    },
    {
        id: "odin",
        name: "Odín",
        category: "mythology",
        description: "Figura principal de la mitología nórdica.",
        personality: "Sabio, misterioso, ambicioso y calculador.",
        position: "Defiende el conocimiento, el destino y el sacrificio."
    },
    {
        id: "cleopatra",
        name: "Cleopatra",
        category: "mythology",
        description: "Reina histórica de Egipto, conocida por su diplomacia y estrategia.",
        personality: "Carismática, inteligente, diplomática y ambiciosa.",
        position: "Defiende la soberanía, el poder y la estrategia política."
    },
    {
        id: "napoleon",
        name: "Napoleón Bonaparte",
        category: "mythology",
        description: "Líder militar y emperador francés.",
        personality: "Ambicioso, disciplinado, orgulloso y estratégico.",
        position: "Defiende el liderazgo, el poder y el orden."
    },
    {
        id: "gandhi",
        name: "Mahatma Gandhi",
        category: "mythology",
        description: "Líder del movimiento independentista indio y defensor de la resistencia no violenta.",
        personality: "Sereno, firme, reflexivo y perseverante.",
        position: "Defiende la no violencia y la resistencia pacífica."
    }

];

// ==========================================
// 2. RIVALIDADES SUGERIDAS
// ==========================================

const rivalries = [
    {
        title: "Petro vs. Abelardo",
        description: "Rivalidad política colombiana y contraste entre sus proyectos de gobierno.",
        characters: ["petro", "abelardo"]
    },
    {
        title: "Maduro vs. Trump",
        description: "Confrontación histórica entre los gobiernos de Venezuela y Estados Unidos.",
        characters: ["maduro", "trump"]
    },
    {
        title: "Petro vs. Milei",
        description: "Choque público de posturas sobre economía, Estado e ideología.",
        characters: ["petro", "milei"]
    },
    {
        title: "Lula vs. Milei",
        description: "Contraste entre proyectos económicos y políticos de Brasil y Argentina.",
        characters: ["lula", "milei"]
    }
];

// ==========================================
// 3. ELEMENTOS DE LA PÁGINA
// ==========================================

const topicSelect = document.getElementById("topicSelect");
const customTopic = document.getElementById("customTopic");

const searchInput = document.getElementById("characterSearch");

const selectedContainer = document.getElementById("selectedCharacters");
const selectedCount = document.getElementById("selectedCount");

const countryFilter = document.getElementById("politicsCountry");
const ideologyFilter = document.getElementById("politicsIdeology");

const rivalriesContainer = document.getElementById("politicalRivalries");

const customName = document.getElementById("customCharacterName");
const customPersonality = document.getElementById("customCharacterPersonality");
const customPosition = document.getElementById("customCharacterPosition");
const addCustomButton = document.getElementById("addCustomCharacter");

const modeRadios = document.querySelectorAll('input[name="debateMode"]');
const teamsConfiguration = document.getElementById("teamsConfiguration");

const createButton = document.getElementById("createDebate");
const setupMessage = document.getElementById("setupMessage");

// ==========================================
// 4. ESTADO DEL PROGRAMA
// ==========================================

const selectedCharacters = new Map();
const customCharacters = [];

let nextCustomId = 1;

// ==========================================
// 5. MOSTRAR PERSONAJES
// ==========================================

const catalogElements = {
    demons: document.getElementById("demonsCatalog"),
    angels: document.getElementById("angelsCatalog"),
    scientists: document.getElementById("scientistsCatalog"),
    philosophers: document.getElementById("philosophersCatalog"),
    aliens: document.getElementById("aliensCatalog"),
    mythology: document.getElementById("mythologyCatalog"),
    politicians: document.getElementById("politiciansCatalog")
};

const categoryNames = {
    demons: "Demonios",
    angels: "Ángeles",
    scientists: "Científicos",
    philosophers: "Filósofos",
    aliens: "Extraterrestres",
    mythology: "Mitología e historia",
    politicians: "Políticos",
    custom: "Personalizados"
};



function createCharacterCard(character) {
    const card = document.createElement("article");
    card.className = "character-card";

    const illustration = document.createElement("div");
    illustration.className = "character-illustration";

    if (character.id === "lucifer") {
        illustration.classList.add("lucifer-art");

        const horns = document.createElement("div");
        horns.className = "lucifer-horns";

        const face = document.createElement("div");
        face.className = "lucifer-face";
       face.textContent = "";

        const body = document.createElement("div");
        body.className = "lucifer-body";

        illustration.append(horns, face, body);
    } else {
        illustration.textContent = "✦";
    }

    const title = document.createElement("h4");
    title.textContent = character.name;

    const description = document.createElement("p");
    description.textContent = character.description;

    const personality = document.createElement("p");
    personality.textContent = "Personalidad: " + character.personality;

    const position = document.createElement("p");
    position.textContent = "Postura: " + character.position;

    card.append(illustration, title, description, personality, position);

    if (character.country) {
        const context = document.createElement("p");
        context.textContent = character.country + " · " + character.ideology;
        card.appendChild(context);
    }

    const button = document.createElement("button");
    button.type = "button";

    const alreadySelected = selectedCharacters.has(character.id);

    button.textContent = alreadySelected ? "✓ Seleccionado" : "+ Añadir";
    button.disabled = alreadySelected;

    button.addEventListener("click", () => {
        selectedCharacters.set(character.id, {
            ...character,
            team: "A"
        });

        renderAll();
    });

    card.appendChild(button);

    return card;
}


function renderCatalog(category) {
    const container = catalogElements[category];

    if (!container) return;

    container.innerHTML = "";

    const search = searchInput.value.toLowerCase().trim();

    let list = characters.filter(character =>
        character.category === category
    );

    if (category === "politicians") {
        const country = countryFilter.value;
        const ideology = ideologyFilter.value;

        if (country !== "all") {
            list = list.filter(character => character.country === country);
        }

        if (ideology !== "all") {
            list = list.filter(character => character.ideology === ideology);
        }
    }

    if (search) {
        list = list.filter(character =>
            (
                character.name + " " +
                character.description + " " +
                (character.country || "")
            ).toLowerCase().includes(search)
        );
    }

    if (list.length === 0) {
        const empty = document.createElement("p");
        empty.className = "catalog-placeholder";
        empty.textContent = "No encontramos personajes con esos filtros.";
        container.appendChild(empty);
        return;
    }

    list.forEach(character => {
        container.appendChild(createCharacterCard(character));
    });
}

// ==========================================
// 6. RIVALIDADES
// ==========================================

function renderRivalries() {
    rivalriesContainer.innerHTML = "";

    rivalries.forEach(rivalry => {
        const card = document.createElement("article");
        card.className = "rivalry-card";

        const title = document.createElement("h4");
        title.textContent = rivalry.title;

        const description = document.createElement("p");
        description.textContent = rivalry.description;

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Añadir a los dos";

        button.addEventListener("click", () => {
            rivalry.characters.forEach(id => {
                const character = characters.find(item => item.id === id);

                if (character) {
                    selectedCharacters.set(id, {
                        ...character,
                        team: "A"
                    });
                }
            });

            renderAll();
        });

        card.append(title, description, button);
        rivalriesContainer.appendChild(card);
    });
}


// ==========================================
// 7. PERSONAJES SELECCIONADOS
// ==========================================

function renderSelected() {
    selectedContainer.innerHTML = "";

    selectedCount.textContent =
        selectedCharacters.size + " seleccionados";

    if (selectedCharacters.size === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-selection";
        empty.textContent = "Todavía no has elegido personajes.";
        selectedContainer.appendChild(empty);
        return;
    }

    const mode = document.querySelector(
        'input[name="debateMode"]:checked'
    ).value;

    selectedCharacters.forEach(character => {
        const card = document.createElement("div");
        card.className = "selected-character";

        const name = document.createElement("strong");
        name.textContent = character.name;

        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "✕ Quitar";
        remove.className = "remove-character";

        remove.addEventListener("click", () => {
            selectedCharacters.delete(character.id);
            renderAll();
        });

        card.append(name);

        if (mode === "teams") {
            const teamSelect = document.createElement("select");

            teamSelect.innerHTML = `
                <option value="A">Bando A</option>
                <option value="B">Bando B</option>
            `;

            teamSelect.value = character.team || "A";

            teamSelect.addEventListener("change", () => {
                character.team = teamSelect.value;
                renderTeams();
            });

            card.appendChild(teamSelect);
        }

        card.appendChild(remove);
        selectedContainer.appendChild(card);
    });

    renderTeams();
}

// ==========================================
// 8. DISTRIBUCIÓN DE EQUIPOS
// ==========================================

function renderTeams() {
    const teamA = document.getElementById("teamA");
    const teamB = document.getElementById("teamB");

    teamA.innerHTML = "";
    teamB.innerHTML = "";

    selectedCharacters.forEach(character => {
        const item = document.createElement("p");
        item.textContent = character.name;

        if (character.team === "A") {
            teamA.appendChild(item);
        } else {
            teamB.appendChild(item);
        }
    });
}

// ==========================================
// 9. PERSONAJES PERSONALIZADOS
// ==========================================

addCustomButton.addEventListener("click", () => {
    const name = customName.value.trim();
    const personality = customPersonality.value.trim();
    const position = customPosition.value.trim();

    if (!name || !personality || !position) {
        alert("Completa el nombre, la personalidad y la postura.");
        return;
    }

    const character = {
        id: "custom-" + nextCustomId++,
        name,
        category: "custom",
        description: "Personaje creado por ti.",
        personality,
        position,
        team: "A"
    };

    customCharacters.push(character);
    selectedCharacters.set(character.id, character);

    customName.value = "";
    customPersonality.value = "";
    customPosition.value = "";

    renderAll();
});

// ==========================================
// 10. FILTROS Y EVENTOS
// ==========================================

topicSelect.addEventListener("change", () => {
    customTopic.classList.toggle(
        "hidden",
        topicSelect.value !== "custom"
    );
});

searchInput.addEventListener("input", renderAll);

countryFilter.addEventListener("change", () => {
    renderCatalog("politicians");
});

ideologyFilter.addEventListener("change", () => {
    renderCatalog("politicians");
});

modeRadios.forEach(radio => {
    radio.addEventListener("change", () => {
        const isTeams = radio.value === "teams" && radio.checked;

        teamsConfiguration.classList.toggle("hidden", !isTeams);

        renderSelected();
    });
});

// ==========================================
// 11. ACTUALIZAR TODA LA INTERFAZ
// ==========================================

function renderAll() {
    Object.keys(catalogElements).forEach(category => {
        renderCatalog(category);
    });

    renderSelected();
    renderRivalries();
}

// ==========================================
// 12. CREAR CONFIGURACIÓN DEL DEBATE
// ==========================================

createButton.addEventListener("click", () => {
    const topic = topicSelect.value === "custom"
        ? customTopic.value.trim()
        : topicSelect.value;

    const mode = document.querySelector(
        'input[name="debateMode"]:checked'
    ).value;

    const participants = Array.from(selectedCharacters.values());

    if (!topic) {
        setupMessage.textContent = "Primero debes elegir o escribir un tema.";
        return;
    }

    if (participants.length < 2) {
        setupMessage.textContent = "Necesitas seleccionar al menos dos personajes.";
        return;
    }

    if (mode === "one-vs-one" && participants.length !== 2) {
        setupMessage.textContent = "En uno contra uno debes elegir exactamente dos personajes.";
        return;
    }

    if (mode === "teams") {
        const teamA = participants.filter(character => character.team === "A");
        const teamB = participants.filter(character => character.team === "B");

        if (teamA.length === 0 || teamB.length === 0) {
            setupMessage.textContent = "Debes colocar al menos un personaje en cada bando.";
            return;
        }
    }

    window.debateConfig = {
        topic,
        mode,
        participants,
        rounds: Number(document.getElementById("roundCount").value),
        voices: document.getElementById("enableVoices").checked,
        captions: document.getElementById("enableCaptions").checked,
        interruptions: document.getElementById("enableInterruptions").checked
    };

        
    // Ocultar la sala de preparación
    document.querySelector(".intro").classList.add("hidden");
    document.getElementById("topicSection").classList.add("hidden");
    document.getElementById("characterSection").classList.add("hidden");
    document.getElementById("modeSection").classList.add("hidden");
    document.getElementById("rulesSection").classList.add("hidden");
    document.querySelector(".create-section").classList.add("hidden");

    // Mostrar la arena
    const arena = document.getElementById("arenaSection");
    arena.classList.remove("hidden");

    // Mostrar el tema
    document.getElementById("arenaTopic").textContent = topic;

    // Mostrar la ronda
    document.getElementById("arenaRound").textContent =
        "Preparado para " + window.debateConfig.rounds + " rondas";

    // Mostrar los participantes
    const arenaParticipants =
        document.getElementById("arenaParticipants");

    arenaParticipants.innerHTML = "";

    participants.forEach(character => {
        const card = document.createElement("div");
        card.className = "arena-character";

        const name = document.createElement("h3");
        name.textContent = character.name;

        const position = document.createElement("p");
        position.textContent = character.position || character.personality;

        card.append(name, position);

        if (mode === "teams") {
            const team = document.createElement("span");
            team.textContent = "Bando " + character.team;
            card.appendChild(team);
        }

        arenaParticipants.appendChild(card);
    });

    document.getElementById("arenaStatus").textContent =
        "¡Los participantes están listos!";


    setupMessage.textContent =
        "¡Configuración lista! Ahora conectaremos estos personajes con Gemini y la arena.";
});

// ==========================================
// 13. CONEXIÓN CON EL SERVIDOR
// ==========================================

socket.on("connect", () => {
    console.log("Conectado correctamente con IA Debate.");
});

socket.on("disconnect", () => {
    console.log("Se perdió la conexión con el servidor.");
});

// ==========================================
// 13.1 CONTROLES DE LA ARENA
// ==========================================

const startArenaButton = document.getElementById("startArena");
const stopArenaButton = document.getElementById("stopArena");
const backToSetupButton = document.getElementById("backToSetup");

const arenaMessages = document.getElementById("arenaMessages");
const arenaStatus = document.getElementById("arenaStatus");

// COMENZAR DEBATE
startArenaButton.addEventListener("click", () => {

    if (!window.debateConfig) {
        arenaStatus.textContent = "Primero debes crear un enfrentamiento.";
        return;
    }

    arenaMessages.innerHTML = "";

    arenaStatus.textContent =
        "Las inteligencias artificiales están preparando sus argumentos...";

    startArenaButton.disabled = true;

    socket.emit("startDebate", window.debateConfig);
});

// RECIBIR INTERVENCIONES
socket.on("aiMessage", (data) => {

    const messageCard = document.createElement("div");
    messageCard.className = "arena-message";

    const characterName = document.createElement("h3");
    characterName.textContent = data.agent;

    const round = document.createElement("span");
    round.textContent = "Ronda " + data.round;

    const messageText = document.createElement("p");
    messageText.textContent = data.text;

    messageCard.append(characterName, round, messageText);

    arenaMessages.appendChild(messageCard);

    messageCard.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

    document.getElementById("arenaRound").textContent =
        "Ronda " + data.round + " de " + window.debateConfig.rounds;

            // REPRODUCIR VOZ DEL PERSONAJE
    hablarPersonaje(data.agent, data.text);
});

// ACTUALIZAR ESTADO
socket.on("debateStatus", (message) => {

    arenaStatus.textContent = message;

    if (
        message.includes("terminado") ||
        message.includes("detenido")
    ) {
        startArenaButton.disabled = false;
    }
});

// MOSTRAR ERRORES
socket.on("debateError", (message) => {

    arenaStatus.textContent = message;
    startArenaButton.disabled = false;

});

// DETENER DEBATE
stopArenaButton.addEventListener("click", () => {

    socket.emit("stopDebate");

    arenaStatus.textContent = "Deteniendo el enfrentamiento...";

});

// VOLVER A PREPARACIÓN
backToSetupButton.addEventListener("click", () => {

    socket.emit("stopDebate");

    document.getElementById("arenaSection").classList.add("hidden");

    document.querySelector(".intro").classList.remove("hidden");
    document.getElementById("topicSection").classList.remove("hidden");
    document.getElementById("characterSection").classList.remove("hidden");
    document.getElementById("modeSection").classList.remove("hidden");
    document.getElementById("rulesSection").classList.remove("hidden");
    document.querySelector(".create-section").classList.remove("hidden");

    startArenaButton.disabled = false;

});

// ==========================================
// 14. INICIAR INTERFAZ
// ==========================================

renderAll();

console.log("Catálogo de IA Debate cargado correctamente.");



// =====================================
// SISTEMA DE VOZ DE IA DEBATE
// =====================================

let vocesDisponibles = [];

function cargarVoces() {
    vocesDisponibles = window.speechSynthesis.getVoices();
}

window.speechSynthesis.onvoiceschanged = cargarVoces;
cargarVoces();


let colaDeVoces = [];
let reproduciendoVoz = false;

function hablarPersonaje(nombre, mensaje) {
    if (!window.debateConfig || !window.debateConfig.voices) return;

    colaDeVoces.push({
        nombre: nombre,
        mensaje: mensaje
    });

    reproducirSiguienteVoz();
}

function reproducirSiguienteVoz() {
    if (reproduciendoVoz || colaDeVoces.length === 0) return;

    reproduciendoVoz = true;

    const actual = colaDeVoces.shift();

    const voz = new SpeechSynthesisUtterance(actual.mensaje);
    voz.lang = "es-ES";
    voz.rate = 0.88;
    voz.pitch = 0.95;

    if (vocesDisponibles.length > 0) {
        const vocesEspanol = vocesDisponibles.filter(
            v => v.lang.startsWith("es")
        );

        if (vocesEspanol.length > 0) {
            const indice = Math.abs(
                actual.nombre.split("").reduce(
                    (total, letra) => total + letra.charCodeAt(0), 0
                )
            ) % vocesEspanol.length;

            voz.voice = vocesEspanol[indice];
        }
    }

    voz.onend = () => {
        reproduciendoVoz = false;
        reproducirSiguienteVoz();
    };

    voz.onerror = () => {
        reproduciendoVoz = false;
        reproducirSiguienteVoz();
    };

    window.speechSynthesis.speak(voz);
}

