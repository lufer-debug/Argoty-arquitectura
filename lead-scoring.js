export const coverageCities = ["Cali", "Palmira", "Jamundi", "Jamundí", "Buga", "Tulua", "Tuluá"];

export function scoreProject({ projectType, city, startTime, investment, visitInterest }) {
  const scores = {};

  if (!projectType) scores.projectType = null;
  else scores.projectType = projectType === "Otro" ? 0 : 2;

  if (!city) scores.city = null;
  else scores.city = coverageCities.some((item) => item.toLowerCase() === city.trim().toLowerCase()) ? 2 : 1;

  if (!startTime) scores.startTime = null;
  else if (startTime === "En 1 a 3 meses") scores.startTime = 2;
  else if (startTime === "En 3 a 6 meses") scores.startTime = 1;
  else scores.startTime = 0;

  if (!investment) scores.investment = null;
  else if (investment === "Sí, Full Experience") scores.investment = 2;
  else if (investment === "Necesito orientación") scores.investment = 1;
  else scores.investment = 0;

  if (!visitInterest) scores.visitInterest = null;
  else if (visitInterest === "Sí") scores.visitInterest = 2;
  else if (visitInterest === "Tal vez") scores.visitInterest = 1;
  else scores.visitInterest = 0;

  const complete = Object.values(scores).every((value) => value !== null);
  const total = complete ? Object.values(scores).reduce((sum, value) => sum + value, 0) : null;

  let classification = "Pendiente de clasificación";
  if (complete) {
    if (total >= 8) classification = "Oportunidad con alta disposición";
    else if (total >= 4) classification = "Oportunidad en desarrollo";
    else classification = "Oportunidad con seguimiento opcional";
  }

  let action = "Solicita la información pendiente para completar la clasificación.";
  if (complete) {
    if (total >= 8) action = "Atención prioritaria y ofrecer solicitud de visita técnica.";
    else if (total >= 4) action = "Enviar información de valor y ofrecer agendamiento.";
    else action = "Orientación general y seguimiento opcional con autorización.";
  }

  const outOfCoverage = city && !coverageCities.some((item) => item.toLowerCase() === city.trim().toLowerCase());
  if (outOfCoverage) action += " La ciudad indicada está fuera de la cobertura habitual y requiere revisión.";

  return { scores, total, complete, classification, action, outOfCoverage };
}
