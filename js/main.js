import { CONFIG } from "./config.js";
import { createChatbot } from "./chatbot.js";

const demoMode = new URLSearchParams(window.location.search).get("demo") === "1";

document.querySelector("#year").textContent = new Date().getFullYear();

if (demoMode) {
  const badge = document.createElement("div");
  badge.className = "toast show";
  badge.textContent = "Prototipo académico — datos simulados";
  badge.style.bottom = "84px";
  document.body.appendChild(badge);
  document.querySelector("#demo-panel").hidden = false;
}

const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
window.addEventListener("scroll", () => header.classList.toggle("scrolled", window.scrollY > 20), { passive: true });
menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!open));
  menuToggle.setAttribute("aria-label", open ? "Abrir menú" : "Cerrar menú");
  nav.classList.toggle("open", !open);
});
nav.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
});

const revealObserver = "IntersectionObserver" in window ? new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 }) : null;
document.querySelectorAll(".reveal").forEach((node) => {
  if (revealObserver) revealObserver.observe(node);
  else node.classList.add("visible");
});

const projects = [
  ["consultorio 1.png","Consultorio odontológico"],
  ["consultorio 2.png","Espacio de atención"],
  ["consultorio 3.png","Consultorio de salud"],
  ["consultorio 4.png","Diseño de consultorio"],
  ["consultorio 5.png","Espacio profesional"],
  ["consultorio 6.png","Interior de consultorio"],
  ["consultorio 7.png","Espacio de salud"],
  ["consultorio 8.png","Diseño interior"],
  ["consultorio 9.png","Proyecto de consultorio"],
  ["recepcion.png","Recepción"],
  ["recepcion (2).png","Recepción"],
  ["rehabilitacion.png","Espacio de rehabilitación"],
  ["local - consultorio.png","Local para consultorio"]
];

const gallery = document.querySelector("#gallery");
projects.forEach(([file, caption], index) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "gallery-card";
  card.dataset.index = index;
  card.setAttribute("aria-label", `Ampliar ${caption}`);
  const image = document.createElement("img");
  image.src = `public/assets/${encodeURI(file)}`;
  image.alt = caption;
  image.loading = "lazy";
  image.decoding = "async";
  const label = document.createElement("span");
  label.className = "gallery-caption";
  label.textContent = caption;
  card.append(image, label);
  gallery.appendChild(card);
});

const lightbox = document.querySelector("#lightbox");
const lightboxImage = lightbox.querySelector("img");
const lightboxCaption = lightbox.querySelector("figcaption");
let lightboxIndex = 0;
function showLightbox(index) {
  lightboxIndex = (index + projects.length) % projects.length;
  const [file, caption] = projects[lightboxIndex];
  lightboxImage.src = `public/assets/${encodeURI(file)}`;
  lightboxImage.alt = caption;
  lightboxCaption.textContent = `${caption} · ${lightboxIndex + 1} / ${projects.length}`;
  lightbox.hidden = false;
  lightbox.classList.add("open");
  lightbox.querySelector(".lightbox-close").focus();
}
gallery.addEventListener("click", (event) => {
  const card = event.target.closest(".gallery-card");
  if (card) showLightbox(Number(card.dataset.index));
});
lightbox.querySelector(".lightbox-close").addEventListener("click", () => { lightbox.classList.remove("open"); lightbox.hidden = true; });
lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showLightbox(lightboxIndex - 1));
lightbox.querySelector(".lightbox-next").addEventListener("click", () => showLightbox(lightboxIndex + 1));
lightbox.addEventListener("click", (event) => { if (event.target === lightbox) { lightbox.classList.remove("open"); lightbox.hidden = true; } });
document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("open")) return;
  if (event.key === "Escape") { lightbox.classList.remove("open"); lightbox.hidden = true; }
  if (event.key === "ArrowLeft") showLightbox(lightboxIndex - 1);
  if (event.key === "ArrowRight") showLightbox(lightboxIndex + 1);
});

function setFieldError(input, message) {
  input.classList.toggle("invalid", Boolean(message));
  input.setAttribute("aria-invalid", String(Boolean(message)));
  const error = input.parentElement.querySelector(".error");
  if (error) error.textContent = message;
}
function validateRequiredForm(form) {
  let valid = true;
  form.querySelectorAll("[required]").forEach((field) => {
    if (field.type === "checkbox") {
      if (!field.checked) valid = false;
      return;
    }
    let message = "";
    if (!field.value.trim()) message = "Este campo es obligatorio.";
    else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) message = "Ingresa un correo electrónico válido.";
    setFieldError(field, message);
    if (message) valid = false;
  });
  return valid;
}

const guideForm = document.querySelector("#guide-form");
guideForm.addEventListener("input", (event) => { if (event.target.matches("input")) setFieldError(event.target, event.target.value.trim() ? "" : event.target.required ? "Este campo es obligatorio." : ""); });
guideForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const consent = guideForm.elements.consent;
  const valid = validateRequiredForm(guideForm);
  if (!consent.checked) {
    guideForm.querySelector("[data-guide-consent-error]").textContent = "Debes autorizar el tratamiento de datos para solicitar la guía.";
  } else guideForm.querySelector("[data-guide-consent-error]").textContent = "";
  if (!valid) return;
  guideForm.querySelector(".form-status").textContent = "Material preliminar abierto. Este prototipo no almacena ni envía tus datos.";
  const guide = [
    "GUIA PRELIMINAR - ARGOTY ARQUITECTURA",
    "Material académico y preliminar. No sustituye asesoría técnica ni revisión normativa profesional.",
    "",
    "Aspectos iniciales a revisar:",
    "1. Programa de atención y distribución funcional.",
    "2. Recorridos, accesos y uso de cada área.",
    "3. Ubicación de redes técnicas y condicionantes del espacio.",
    "",
    "Full Experience incluye diseño y planificación, no ejecución física de obra.",
    "Cobertura: Cali, Palmira, Jamundí, Buga y Tuluá."
  ].join("\n");
  const blob = new Blob([guide], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "guia-preliminar-argoty.txt";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  guideForm.reset();
});
document.querySelector("[data-open-guide]").addEventListener("click", () => {
  document.querySelector("#guide-form").scrollIntoView({ behavior: "smooth", block: "center" });
  document.querySelector("#guide-name").focus();
});

const contactForm = document.querySelector("#contact-form");
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const consent = contactForm.elements.consent;
  const valid = validateRequiredForm(contactForm);
  if (!consent.checked) contactForm.querySelector("[data-contact-consent-error]").textContent = "Debes autorizar el tratamiento de datos para enviar la solicitud.";
  else contactForm.querySelector("[data-contact-consent-error]").textContent = "";
  if (!valid) return;
  contactForm.querySelector(".form-status").textContent = "Solicitud de demostración registrada únicamente en esta pantalla. No se enviaron datos.";
  contactForm.reset();
});

const chatWidget = document.querySelector(".chat-widget");
const chatTrigger = document.querySelector(".chat-trigger");
let chatbot;
function toggleChat(open) {
  chatWidget.classList.toggle("open", open);
  chatWidget.setAttribute("aria-hidden", String(!open));
  chatTrigger.setAttribute("aria-expanded", String(open));
  if (open) document.querySelector(".chat-close").focus();
}
chatTrigger.addEventListener("click", () => {
  const open = !chatWidget.classList.contains("open");
  toggleChat(open);
  if (open && !chatbot) chatbot = createChatbot({});
});
document.querySelector(".chat-close").addEventListener("click", () => toggleChat(false));
document.querySelector("#restart-demo").addEventListener("click", () => { chatbot?.restart(); toggleChat(true); });

if (demoMode) {
  window.addEventListener("load", () => window.setTimeout(() => {
    if (!chatbot) chatbot = createChatbot({});
    toggleChat(true);
  }, 700));
}

const whatsapp = document.querySelector(".whatsapp-trigger");
whatsapp.addEventListener("click", () => {
  if (!/^\d{8,15}$/.test(CONFIG.WHATSAPP_NUMBER)) {
    const toast = document.querySelector(".toast");
    toast.textContent = "WhatsApp no configurado: agrega WHATSAPP_NUMBER en js/config.js.";
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 4200);
    return;
  }
  const text = encodeURIComponent("Hola, soy profesional de la salud y me gustaría recibir información sobre Full Experience para diseñar o remodelar mi consultorio.");
  window.open(`https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${text}`, "_blank", "noopener,noreferrer");
});

const visitDialog = document.querySelector("#visit-dialog");
const visitForm = document.querySelector("#visit-form");
document.querySelector("#open-visit-modal").addEventListener("click", () => visitDialog.showModal());
visitForm.querySelector(".dialog-close").addEventListener("click", () => visitDialog.close());
visitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  let valid = true;
  visitForm.querySelectorAll("[required]").forEach((field) => {
    const message = field.value ? "" : "Este campo es obligatorio.";
    setFieldError(field, message);
    if (message) valid = false;
  });
  if (!valid) return;
  visitForm.querySelector(".visit-status").textContent = "Solicitud registrada para demostración. La visita no está confirmada.";
});
