
const socket = io();

// Elementos de la pantalla
const response1 = document.getElementById("response1");
const response2 = document.getElementById("response2");
const chat = document.getElementById("chat");

const startButton = document.getElementById("startDebate");
const sendButton = document.getElementById("sendQuestion");
const questionInput = document.getElementById("question");

// Iniciar debate
startButton.addEventListener("click", () => {
    response1.textContent = "Preparando argumentos...";
    response2.textContent = "Preparando argumentos...";
    chat.innerHTML = "";

    addMessage("SISTEMA", "🔥 ¡QUE COMIENCE EL DEBATE!");

    startButton.disabled = true;

    socket.emit("startDebate");
});

// Recibir mensajes de las inteligencias artificiales
socket.on("aiMessage", (data) => {
    const isCatolica = data.agent.includes("CATÓLICA");

    if (isCatolica) {
        response1.textContent = data.text;
    } else {
        response2.textContent = data.text;
    }

    addMessage(data.agent, data.text);
});

// Mostrar mensajes en la conversación central
function addMessage(agent, message) {
    const messageBox = document.createElement("div");
    const name = document.createElement("strong");
    const content = document.createElement("p");

    name.textContent = agent;
    content.textContent = message;

    messageBox.classList.add("message");
    messageBox.appendChild(name);
    messageBox.appendChild(content);

    chat.appendChild(messageBox);

    chat.scrollTop = chat.scrollHeight;
}

// Recibir estados del debate
socket.on("debateStatus", (status) => {
    addMessage("SISTEMA", status);

    if (
        status.includes("terminado") ||
        status.includes("detenido")
    ) {
        startButton.disabled = false;
    }
});

// Mostrar errores
socket.on("debateError", (error) => {
    addMessage("ERROR", error);
    startButton.disabled = false;
});

// Comprobar conexión
socket.on("connect", () => {
    console.log("Conectado correctamente con IA Debate.");
});

socket.on("disconnect", () => {
    console.log("Se perdió la conexión con el servidor.");
});

// La intervención del público la conectaremos en el siguiente paso.
sendButton.addEventListener("click", () => {
    alert("¡Estamos preparando la intervención del público!");
});
