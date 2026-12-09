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

function esperar(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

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


app.use(express.static("public"));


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
            socket.emit("debateError", "La configuración del debate no es válida.");
            return;
        }

        debateActivo = true;
        detenerDebate = false;

        const participants = config.participants;
        const mode = config.mode;
        const rounds = Math.max(1, Math.min(15, Number(config.rounds) || 5));

        const orden = crearOrdenDeTurnos(participants, mode);

        const history = [];

        socket.emit("debateStatus", "¡El debate ha comenzado!");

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

                    const personality = `
Eres ${character.name}.

DESCRIPCIÓN:
${character.description || "No hay descripción adicional."}

PERSONALIDAD:
${character.personality || "Inteligente, firme y argumentativo."}

POSTURA:
${character.position || "Defiende su propia perspectiva sobre el tema."}

Tu personalidad y postura deben mantenerse durante todo el debate.
No cambies de opinión simplemente para agradar a los demás.
`;

                    const prompt = `
TEMA DEL DEBATE:
${config.topic}

MODALIDAD:
${mode}

RONDA:
${ronda} de ${rounds}

TU RIVAL PRINCIPAL EN ESTA INTERVENCIÓN:
${rival ? rival.name : "Los demás participantes"}

HISTORIAL COMPLETO:
${transcript}

INSTRUCCIONES:

1. Responde directamente a los argumentos anteriores.
2. Defiende tu postura con razones y ejemplos.
3. Señala contradicciones y errores de razonamiento.
4. Puedes utilizar ironía, sarcasmo y provocaciones intelectuales.
5. No inventes datos, citas ni acontecimientos históricos.
6. Distingue los hechos comprobados de las opiniones y creencias.
7. No ataques características personales protegidas.
8. No repitas argumentos que ya hayas presentado.
9. Mantén una personalidad reconocible y coherente.
10. Habla en español natural, expresivo y entretenido.

No escribas instrucciones ni explicaciones sobre tu papel.
Habla directamente como el personaje.

Termina con una pregunta o una provocación que permita
que el siguiente participante tenga algo que responder.

Tu intervención debe tener entre 70 y 130 palabras.
`;

                    socket.emit("debateStatus",
                        `Ronda ${ronda} de ${rounds} · Turno de ${character.name}`
                    );

                    const response = await generarRespuesta({
                        model: MODEL,
                        contents: prompt,
                        config: {
                            systemInstruction: personality,
                            temperature: 0.9
                        }
                    });

                    const message = response.text;

                    if (!message) {
                        throw new Error(
                            `Gemini no devolvió una respuesta para ${character.name}.`
                        );
                    }

                    history.push(`${character.name}: ${message}`);

                    socket.emit("aiMessage", {
                        agent: character.name,
                        characterId: character.id,
                        text: message,
                        round: ronda
                    });

                    socket.emit("chatMessage", {
                        agent: character.name,
                        characterId: character.id,
                        text: message,
                        round: ronda
                    });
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
