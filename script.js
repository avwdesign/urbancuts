const SV = document.documentElement.lang === "sv";
const T = SV ? {
  openMenu: "Öppna menyn",
  closeMenu: "Stäng menyn",
  name: "Skriv ditt namn (minst 2 tecken).",
  email: "Skriv en giltig e-postadress.",
  service: "Välj en tjänst.",
  message: "Berätta önskad dag och tid (minst 10 tecken).",
  fix: "Rätta de markerade fälten.",
  demo: "Tack! Detta är en demoförfrågan och har inte skickats till en riktig salong.",
} : {
  openMenu: "Open menu",
  closeMenu: "Close menu",
  name: "Enter your name (at least 2 characters).",
  email: "Enter a valid email address.",
  service: "Choose a service.",
  message: "Tell us the preferred day and time (at least 10 characters).",
  fix: "Please fix the highlighted fields.",
  demo: "Thank you! This is a demo request and has not been sent to a real shop.",
};

const header = document.querySelector(".site-header");
const nav = header.querySelector("nav");
const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector("#menu");

function setMenu(open) {
  nav.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? T.closeMenu : T.openMenu);
}

toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    toggle.focus();
  }
});

window.matchMedia("(min-width: 801px)").addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});

const links = menu.querySelectorAll("a[href^='#']:not(.nav-book)");
const sections = [...document.querySelectorAll("main section[id]")];
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        const active = link.getAttribute("href") === "#" + entry.target.id;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-40% 0px -50% 0px" });
  sections.forEach((section) => observer.observe(section));
}

const serviceSelect = document.querySelector("#service");
document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    serviceSelect.value = link.dataset.service;
  });
});

const form = document.querySelector("#contact-form");
const status = document.querySelector("#form-status");
const honeypot = document.querySelector("#website");
const fields = [...form.querySelectorAll("input, select, textarea")].filter((field) => field !== honeypot);

function setError(field, message) {
  const error = document.querySelector("#" + field.id + "-error");
  if (error) error.textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

function validate(field) {
  const value = field.value.trim();
  let message = "";
  if (field.name === "name" && value.length < 2) message = T.name;
  if (field.name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = T.email;
  if (field.name === "service" && value === "") message = T.service;
  if (field.name === "message" && value.length < 10) message = T.message;
  setError(field, message);
  return message === "";
}

fields.forEach((field) => {
  field.addEventListener("blur", () => validate(field));
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") validate(field);
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (honeypot.value !== "") {
    form.reset();
    return;
  }
  let valid = true;
  let firstInvalid = null;
  fields.forEach((field) => {
    if (!validate(field)) {
      valid = false;
      firstInvalid ||= field;
    }
  });
  if (!valid) {
    status.textContent = T.fix;
    firstInvalid.focus();
    return;
  }
  status.textContent = T.demo;
  form.reset();
  fields.forEach((field) => field.removeAttribute("aria-invalid"));
});

document.querySelector("#year").textContent = new Date().getFullYear();
