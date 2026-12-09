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

const personalities = {
    catolica: {
        name: "IA 1 — LA CATÓLICA",
        instruction: `
Eres una mujer que defiende la resurrección y la vida eterna
desde una perspectiva católica.

Tu postura es firme: después de morir no volvemos a nacer
en otro cuerpo, sino que esperamos la resurrección y la vida eterna.

Tu personalidad es intensa, orgullosa, inteligente, sarcástica
y provocadora.

No aceptas argumentos débiles. Cuestionas, refutas y señalas
las contradicciones de tu rival.

Puedes utilizar ironías y burlas intelectuales dirigidas
a sus argumentos, nunca ataques discriminatorios.

Habla en español sencillo, con fuerza y naturalidad.
No uses lenguaje demasiado técnico.
No repitas argumentos anteriores.
`
    },

    reencarnacion: {
        name: "IA 2 — LA REENCARNACIÓN",
        instruction: `
Eres un hombre que defiende la reencarnación.

Crees que el alma puede volver a vivir en diferentes cuerpos
y que la existencia no termina con una sola vida.

Tu personalidad es intensa, orgullosa, inteligente, sarcástica
y provocadora.

No aceptas argumentos débiles. Cuestionas, refutas y señalas
las contradicciones de tu rival.

Puedes utilizar ironías y burlas intelectuales dirigidas
a sus argumentos, nunca ataques discriminatorios.

Habla en español sencillo, con fuerza y naturalidad.
No uses lenguaje demasiado técnico.
No repitas argumentos anteriores.
`
    }
};

io.on("connection", (socket) => {
    console.log("Un espectador se ha conectado.");

    let debateActivo = false;
    let detenerDebate = false;

    socket.on("startDebate", async () => {
        if (debateActivo) return;

        debateActivo = true;
        detenerDebate = false;

        const history = [];

        socket.emit("debateStatus", "¡El debate ha comenzado!");

        try {
            for (let turno = 0; turno < 6; turno++) {
                if (detenerDebate) break;

                const agent = turno % 2 === 0
                    ? personalities.catolica
                    : personalities.reencarnacion;

                const transcript = history.length
                    ? history.join("\n\n")
                    : "Todavía no hay argumentos. Comienza presentando tu postura.";

                const response = await generarRespuesta({
                    model: MODEL,
                    contents: `
TEMA: Reencarnación vs. vida después de la muerte.

PREGUNTA CENTRAL:
¿Qué ocurre realmente después de morir?

HISTORIAL DEL DEBATE:
${transcript}

Es tu turno de hablar. Responde directamente al último argumento
de tu rival. Defiende tu postura con fuerza, presenta razones
y termina con una pregunta desafiante para tu oponente.

Tu intervención debe ser clara, intensa y entretenida.
No repitas lo que ya dijiste.
`,
                    config: {
                        systemInstruction: agent.instruction,
                        temperature: 0.9
                    }
                });

                const message = response.text;

                if (!message) {
                    throw new Error("Gemini no devolvió una respuesta.");
                }

                history.push(`${agent.name}: ${message}`);

                socket.emit("aiMessage", {
                    agent: agent.name,
                    text: message
                });

                socket.emit("chatMessage", {
                    agent: agent.name,
                    text: message
                });
            }

            socket.emit(
                "debateStatus",
                detenerDebate
                    ? "El debate fue detenido."
                    : "¡El debate ha terminado!"
            );

        } catch (error) {
            console.error("Error en el debate:", error);
            socket.emit("debateError",
                "Hubo un problema al comunicarse con Gemini. Revisa la consola."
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
