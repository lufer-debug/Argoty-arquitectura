import { scoreProject } from "./lead-scoring.js";

const labels = {
  projectType: "Tipo de proyecto",
  city: "Ciudad",
  startTime: "Tiempo de inicio",
  investment: "Disposición a invertir",
  visitInterest: "Interés en visita"
};

export function createChatbot({ onUpdate }) {
  const messages = document.querySelector("#chat-messages");
  const options = document.querySelector("#chat-options");
  const demoAnswers = document.querySelector("#demo-answers");
  const demoScores = document.querySelector("#demo-scores");
  const demoTotal = document.querySelector("#demo-total");
  const demoAction = document.querySelector("#demo-action");
  const demoPanel = document.querySelector("#demo-panel");
  const answers = { projectType: "", city: "", startTime: "", investment: "", visitInterest: "" };
  const customLabels = { projectType: "", city: "", startTime: "", investment: "", visitInterest: "" };
  let step = 0;

  const questions = [
    { key: "projectType", text: "¿Qué tipo de proyecto tienes en mente?", choices: ["Consultorio nuevo", "Remodelación", "Ampliación", "Otro"] },
    { key: "city", text: "¿En qué ciudad se encuentra el proyecto?", choices: ["Cali", "Palmira", "Jamundí", "Buga", "Tuluá", "Otra ciudad"] },
    { key: "startTime", text: "¿Cuándo te gustaría iniciar?", choices: ["En 1 a 3 meses", "En 3 a 6 meses", "Más adelante", "Aún no lo sé"] },
    { key: "investment", text: "¿Has definido una disposición de inversión?", choices: ["Sí, Full Experience", "Necesito orientación", "Aún no"] },
    { key: "visitInterest", text: "¿Te interesaría agendar una visita técnica?", choices: ["Sí", "Tal vez", "No por ahora"] }
  ];

  function addMessage(text, type = "bot") {
    const node = document.createElement("div");
    node.className = `message ${type}`;
    node.textContent = text;
    messages.appendChild(node);
    messages.scrollTop = messages.scrollHeight;
  }

  function renderOptions(choices) {
    options.replaceChildren();
    choices.forEach((choice) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = choice;
      button.addEventListener("click", () => selectChoice(choice));
      options.appendChild(button);
    });
  }

  function selectChoice(choice) {
    if (step >= questions.length) return;
    const question = questions[step];
    if (choice === "Otra ciudad") {
      answers[question.key] = "";
      customLabels[question.key] = "Pendiente";
    } else {
      answers[question.key] = choice;
      customLabels[question.key] = choice;
    }
    addMessage(choice, "user");
    step++;
    if (step < questions.length) {
      window.setTimeout(() => ask(), 220);
    } else {
      window.setTimeout(showSummary, 220);
    }
  }

  function ask() {
    const question = questions[step];
    addMessage(question.text);
    renderOptions(question.choices);
  }

  function showSummary() {
    options.replaceChildren();
    const answerSummary = Object.entries(labels).map(([key, label]) => `${label}: ${customLabels[key]}`).join(". ");
    addMessage(`Resumen de tu necesidad: ${answerSummary}.`);

    const result = scoreProject({
      projectType: answers.projectType,
      city: answers.city,
      startTime: answers.startTime,
      investment: answers.investment,
      visitInterest: answers.visitInterest
    });

    demoPanel.hidden = false;
    demoAnswers.replaceChildren();
    demoScores.replaceChildren();
    Object.entries(labels).forEach(([key, label]) => {
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = label;
      dd.textContent = customLabels[key] || "Pendiente";
      demoAnswers.append(dt, dd);
    });
    Object.entries(result.scores).forEach(([key, value]) => {
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = labels[key];
      dd.textContent = value === null ? "Pendiente" : `${value} / 2`;
      demoScores.append(dt, dd);
    });
    demoTotal.textContent = result.complete ? `Total: ${result.total} / 10 — ${result.classification}` : "Total: pendiente de clasificación";
    demoAction.textContent = result.action;
    addMessage(result.complete ? "Ya puedo orientarte según la información registrada." : "Completa los datos pendientes para obtener una clasificación.");

    const summaryButton = document.createElement("button");
    summaryButton.type = "button";
    summaryButton.textContent = "Solicitar visita técnica";
    summaryButton.addEventListener("click", () => document.querySelector("#visit-dialog").showModal());
    options.appendChild(summaryButton);
    onUpdate?.(result);
  }

  function start() {
    messages.replaceChildren();
    options.replaceChildren();
    Object.keys(answers).forEach((key) => { answers[key] = ""; customLabels[key] = ""; });
    step = 0;
    addMessage("¡Hola! Bienvenido a Argoty Arquitectura. Soy tu asistente virtual. ¿Te gustaría diseñar o remodelar tu consultorio? Puedo orientarte y ayudarte a dar el siguiente paso.");
    window.setTimeout(ask, 300);
  }

  start();
  return { restart: start };
}
