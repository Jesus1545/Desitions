"use strict";

/* ===============================
   DOM
================================ */
const situationText = document.getElementById("situationText");
const optA = document.getElementById("optA");
const optB = document.getElementById("optB");
const timeline = document.getElementById("timeline");
const progressText = document.getElementById("progressText");

/* ===============================
   ESTADO
================================ */
let scenarios = [];
let currentScenario = 0;
let timer = null;

/* PERFIL */
let profile = {
  evitacion_conflicto: 0,
  orientacion_consecuencias: 0,
  impulsividad: 0,
  regulacion_emocional: 0,
  tolerancia_incertidumbre: 0,
  necesidad_control: 0
};

/* ESTADÍSTICAS PARA NORMALIZACIÓN */
const profileStats = {};
const profileCounts = {};

/* ===============================
   INICIO
================================ */
Swal.fire({
  title: "Atención",
  text: "Responde bajo presión. No hay respuestas correctas.",
  icon: "info",
  allowOutsideClick: false
}).then(startGame);

function startGame() {
  fetch("../js/decitions.json")
    .then(r => r.json())
    .then(d => {
      scenarios = d.scenarios;
      calculateProfileStats();
      loadScenario();
    });
}

/* ===============================
   CÁLCULO DE MÁXIMOS
================================ */
function calculateProfileStats() {
  scenarios.forEach(s => {
    s.score_vector.forEach(option => {
      for (let key in option) {
        const val = option[key];

        if (!profileStats[key]) {
          profileStats[key] = { max: 0 };
          profileCounts[key] = 0;
        }

        profileStats[key].max = Math.max(profileStats[key].max, Math.abs(val));
        profileCounts[key]++;
      }
    });
  });
}

/* ===============================
   ESCENARIO
================================ */
function loadScenario() {
  clearTimeout(timer);
  enableButtons();

  if (currentScenario >= scenarios.length) {
    finalizeTest();
    return;
  }

  const s = scenarios[currentScenario];
  situationText.textContent = s.situation;
  optA.textContent = s.options[0];
  optB.textContent = s.options[1];
  updateProgress();

  timeline.style.animation = "none";
  timeline.offsetHeight;
  timeline.style.animation = `timeline ${s.time_limit_seconds}s linear`;

  timer = setTimeout(autoDecision, s.time_limit_seconds * 1000);
}

/* ===============================
   DECISIONES
================================ */
function makeDecision(i) {
  applyScore(scenarios[currentScenario].score_vector[i]);
  next();
}

function autoDecision() {
  const s = scenarios[currentScenario];
  const random = Math.floor(Math.random() * s.score_vector.length);
  applyScore(s.score_vector[random]);
  next();
}

function next() {
  clearTimeout(timer);
  currentScenario++;
  loadScenario();
}

/* ===============================
   PERFIL
================================ */
function applyScore(vector) {
  for (let k in vector) {
    if (profile[k] !== undefined) {
      profile[k] += vector[k];
    }
  }
}

/* ===============================
   FINAL
================================ */
function getDominantTraits(p) {
  return Object.entries(p)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(e => e[0]);
}

function determineEnding(p) {
  const [t1, t2] = getDominantTraits(p);

  if (
    (t1 === "impulsividad" && t2 === "regulacion_emocional") ||
    (t1 === "impulsividad" && p.regulacion_emocional < 45)
  ) {
    return "perfil_reactivo";
  }

  if (
    (t1 === "evitacion_conflicto" && t2 === "necesidad_control")
  ) {
    return "perfil_adaptativo_sumiso";
  }

  if (t1 === "orientacion_consecuencias") {
    return "perfil_pragmatico";
  }

  return "perfil_equilibrado";
}

function interpretProfile(p) {
  const traits = getDominantTraits(p);
  const t = [];

  traits.forEach(trait => {
    switch (trait) {
      case "impulsividad":
        t.push("Tendencia a respuestas rápidas e intensas bajo presión.");
        break;
      case "regulacion_emocional":
        t.push("Capacidad marcada para modular estados emocionales.");
        break;
      case "evitacion_conflicto":
        t.push("Preferencia por reducir confrontaciones incluso a costo personal.");
        break;
      case "orientacion_consecuencias":
        t.push("Enfoque decisional centrado en resultados prácticos.");
        break;
      case "tolerancia_incertidumbre":
        t.push("Mayor comodidad ante escenarios ambiguos.");
        break;
      case "necesidad_control":
        t.push("Búsqueda activa de control para reducir ansiedad situacional.");
        break;
    }
  });

  return t;
}

function finalizeTest() {
  const normalized = {};

  for (let key in profile) {
    const maxPossible = profileCounts[key] * profileStats[key].max;
    const raw = profile[key];

    const value = Math.round((raw / maxPossible) * 100);
    normalized[key] = Math.max(0, Math.min(100, value));
  }

  const result = {
    profile: normalized,
    interpretation: interpretProfile(normalized),
    ending: determineEnding(normalized),
    date: new Date().toISOString()
  };

  localStorage.setItem("lastResult", JSON.stringify(result));
  window.location.href = "result.html";
}

/* ===============================
   UI
================================ */
function updateProgress() {
  progressText.textContent = `${currentScenario + 1}/${scenarios.length}`;
}

function enableButtons() {
  optA.onclick = () => makeDecision(0);
  optB.onclick = () => makeDecision(1);
}
