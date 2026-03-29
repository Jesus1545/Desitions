const result = JSON.parse(localStorage.getItem("lastResult"));

if (!result) {
  document.body.innerHTML = "<p>No hay resultados disponibles.</p>";
  throw new Error("No result data");
}

const profileBars = document.getElementById("profileBars");
const interpretationText = document.getElementById("interpretationText");
const endingText = document.getElementById("endingText");

const labels = {
  evitacion_conflicto: "Evitación del conflicto",
  orientacion_consecuencias: "Orientación a consecuencias",
  impulsividad: "Impulsividad",
  regulacion_emocional: "Regulación emocional",
  tolerancia_incertidumbre: "Tolerancia a la incertidumbre",
  necesidad_control: "Necesidad de control"
};

/* PERFIL VISUAL */
for (let key in result.profile) {
  const value = result.profile[key];
  const percent = value;

  const div = document.createElement("div");
  div.classList.add("trait");

  div.innerHTML = `
    <div class="trait-header">
      <span>${labels[key]}</span>
      <span>${value}</span>
    </div>
    <div class="bar">
      <div class="bar-fill" style="width:${percent}%"></div>
    </div>
  `;

  profileBars.appendChild(div);
}

/* INTERPRETACIÓN */
result.interpretation.forEach(text => {
  const p = document.createElement("p");
  p.textContent = text;
  interpretationText.appendChild(p);
});

/* FINAL */
const endings = {
  perfil_adaptativo_sumiso:
    "Tiendes a adaptarte a contextos exigentes priorizando la estabilidad, incluso cuando implica renuncias personales.",
  perfil_reactivo:
    "Bajo presión, tus decisiones muestran reactividad emocional e impulsividad, lo que puede generar alivio inmediato pero costos posteriores.",
  perfil_pragmatico:
    "Tu patrón decisional se orienta a resultados prácticos, con menor peso de principios abstractos.",
  perfil_equilibrado:
    "Presentas un patrón relativamente equilibrado entre regulación emocional, análisis y toma de decisiones."
};

endingText.textContent = endings[result.ending];

/* ACCIONES */
window.restart = function () {
  localStorage.removeItem("lastResult");
  window.location.href = "index.html";
};

window.exportPDF = function () {
  window.print();
};

