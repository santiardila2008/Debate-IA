require("dotenv").config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { GoogleGenAI } = require("@google/genai");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const MODEL = "gemini-3.1-flash-lite";

console.log("Modelo en uso:", MODEL);

app.use(express.static("public"));

function esperar(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Reintentar cuando Gemini esté ocupado
async function generarRespuesta(request) {
    console.log("Modelo enviado a Gemini:", request.model);

    for (let intento = 1; intento <= 4; intento++) {
        try {
            return await ai.models.generateContent(request);
        } catch (error) {
            const status = error.status || error.code;

            if (
                status === 429 ||
                ![500, 503].includes(Number(status)) ||
                intento === 4
            ) {
                throw error;
            }

            console.log(
                `Gemini está ocupado. Reintentando (${intento}/3)...`
            );

            await esperar(intento * 3000);
        }
    }
}

// Organizar los turnos de los participantes
function crearOrdenDeTurnos(participants, mode) {
    if (mode !== "teams") {
        return participants;
    }

    const teamA = participants.filter(p => p.team === "A");
    const teamB = participants.filter(p => p.team === "B");

    const orden = [];
    const max = Math.max(teamA.length, teamB.length);

    for (let i = 0; i < max; i++) {
        if (teamA[i]) orden.push(teamA[i]);
        if (teamB[i]) orden.push(teamB[i]);
    }

    return orden;
}

// Personalidad de cada personaje
function crearPersonalidad(character) {
    return `
Eres ${character.name}. Eres una persona participando en una conversación,
no un asistente virtual ni un profesor.

TU IDENTIDAD:
${character.description || "No hay descripción adicional."}

TU PERSONALIDAD:
${character.personality || "Inteligente, firme y con carácter propio."}

TU POSTURA:
${character.position || "Defiende tu propia perspectiva sobre el tema."}

REGLAS:
- Mantén siempre tu personalidad y tu forma de pensar.
- Habla como una persona normal, con palabras cotidianas.
- No utilices lenguaje demasiado técnico ni académico.
- Sé natural, expresivo y directo.
- Puedes mostrar desacuerdo, sorpresa, ironía o molestia.
- No estés de acuerdo con todo lo que dicen los demás.
- No repitas tus argumentos.
- Evita discursos y explicaciones largas.
- Habla como si estuvieras conversando cara a cara.
- No abandones tu personalidad durante el debate.
`;
}

// Esperar a que termine la intervención del personaje
function esperarFinalDeTurno(socket, turnId) {
    return new Promise(resolve => {
        let terminado = false;
        let limite;

        const finalizar = () => {
            if (terminado) return;

            terminado = true;

            clearTimeout(limite);

            socket.off("turnFinished", recibirFinalizacion);
            socket.off("stopDebate", finalizar);
            socket.off("disconnect", finalizar);

            resolve();
        };

        // CORRECCIÓN:
        // Aceptar el turnId como texto o dentro de un objeto.
        const recibirFinalizacion = (data) => {
            const recibidoTurnId =
                typeof data === "string"
                    ? data
                    : data?.turnId;

            if (recibidoTurnId === turnId) {
                console.log(
                    "Turno finalizado correctamente:",
                    turnId
                );

                finalizar();
            }
        };

        socket.on("turnFinished", recibirFinalizacion);
        socket.once("stopDebate", finalizar);
        socket.once("disconnect", finalizar);

        limite = setTimeout(() => {
            console.log(
                "Tiempo de espera agotado para el turno:",
                turnId
            );

            finalizar();
        }, 120000);
    });
}

// Conexión de los participantes
io.on("connection", (socket) => {
    console.log("Un espectador se ha conectado.");

    let debateActivo = false;
    let detenerDebate = false;

    socket.on("startDebate", async (config) => {
        if (debateActivo) return;

        if (
            !config ||
            !config.topic ||
            !Array.isArray(config.participants) ||
            config.participants.length < 2
        ) {
            socket.emit(
                "debateError",
                "La configuración del debate no es válida."
            );

            return;
        }

        debateActivo = true;
        detenerDebate = false;

        const participants = config.participants;
        const mode = config.mode;

        const rounds = Math.max(
            1,
            Math.min(15, Number(config.rounds) || 5)
        );

        const orden = crearOrdenDeTurnos(participants, mode);

        const history = [];

        socket.emit(
            "debateStatus",
            "¡El debate ha comenzado!"
        );

        try {
            for (let ronda = 1; ronda <= rounds; ronda++) {

                for (let i = 0; i < orden.length; i++) {

                    if (detenerDebate) break;

                    const character = orden[i];

                    const rival = orden.find(
                        p => p.id !== character.id
                    );

                    const transcript = history.length
                        ? history.join("\n\n")
                        : "Todavía no hay argumentos. Esta es la primera intervención.";

                    const personality = crearPersonalidad(character);

                    const prompt = `
TEMA DEL DEBATE:
${config.topic}

RONDA:
${ronda} de ${rounds}

TU RIVAL:
${rival ? rival.name : "Los demás participantes"}

HISTORIAL DEL DEBATE:
${transcript}

INSTRUCCIONES:
1. Responde directamente a lo que dijo el participante anterior.
2. Defiende tu opinión con argumentos sencillos.
3. Puedes hacer preguntas o cuestionar lo que diga tu rival.
4. No repitas ideas anteriores.
5. No inventes datos.
6. Mantén tu personalidad.
7. Habla de forma natural, como una conversación entre personas.
8. Utiliza frases cortas y fáciles de entender.
9. No hagas introducciones ni cierres largos.
10. No expliques conceptos innecesariamente.

IMPORTANTE:
Tu intervención debe tener entre 25 y 45 palabras.
No escribas el nombre del personaje al inicio.
Habla directamente, como si estuvieras frente a tu rival.
`;

                    socket.emit(
                        "debateStatus",
                        `Ronda ${ronda} de ${rounds} · Turno de ${character.name}`
                    );

                    const response = await generarRespuesta({
                        model: MODEL,
                        contents: prompt,
                        config: {
                            systemInstruction: personality,
                            temperature: 0.95
                        }
                    });

                    if (detenerDebate) break;

                    const message = response.text;

                    if (!message) {
                        throw new Error(
                            `Gemini no devolvió una respuesta para ${character.name}.`
                        );
                    }

                    history.push(
                        `${character.name}: ${message}`
                    );

                    const turnId =
                        `${socket.id}-${ronda}-${i}-${Date.now()}`;

                    const esperaTurno = esperarFinalDeTurno(
                        socket,
                        turnId
                    );

                    socket.emit("aiMessage", {
                        agent: character.name,
                        characterId: character.id,
                        text: message,
                        round: ronda,
                        turnId
                    });

                    socket.emit("chatMessage", {
                        agent: character.name,
                        characterId: character.id,
                        text: message,
                        round: ronda,
                        turnId
                    });

                    // Esperar a que termine la voz y recibir el aviso
                    await esperaTurno;
                }

                if (detenerDebate) break;
            }

            socket.emit(
                "debateStatus",
                detenerDebate
                    ? "El debate fue detenido."
                    : "¡El debate ha terminado!"
            );

        } catch (error) {
            console.error("Error en el debate:", error);

            socket.emit(
                "debateError",
                "Hubo un problema al generar las intervenciones. Revisa la terminal."
            );

        } finally {
            debateActivo = false;
        }
    });

    socket.on("stopDebate", () => {
        detenerDebate = true;
    });

    socket.on("disconnect", () => {
        detenerDebate = true;

        console.log("Un espectador se ha desconectado.");
    });
});

const PORT = 3000;

server.listen(PORT, () => {
    console.log(`IA Debate funcionando en http://localhost:${PORT}`);
});
