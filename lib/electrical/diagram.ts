import { DiagramRequest, GenerationResult } from "@/types/project";

export function generateEngineeringPackage(input: DiagramRequest): GenerationResult {
  const summary = [
    `Project: ${input.projectName}`,
    `Client: ${input.clientName}`,
    `Category: ${beautify(input.category)}`,
    `Supply: ${input.supplyVoltage}`,
    `Phase: ${input.phase === "single" ? "Single-phase" : "Three-phase"}`
  ];

  return {
    summary,
    billOfMaterials: buildBOM(input),
    notes: buildNotes(),
    warnings: buildWarnings(input),
    singleLineSvg: buildSingleLineSvg(input),
    controlSvg: buildControlSvg(input)
  };
}

function buildBOM(input: DiagramRequest) {
  const bom = ["Main incomer isolator / MCCB", "Control MCB", "Surge protection device", "Terminal blocks and wire markers"];
  if (input.utilityAvailable) bom.push("Utility metering / sensing relay");
  if (input.generatorAvailable) bom.push("Generator breaker and interlock / ATS components");
  if (input.solarAvailable) bom.push("PV DC isolator, string protection, inverter/PCS");
  if (input.batteryAvailable) bom.push("Battery rack, BMS interface, DC protection");
  if (input.category === "pump_control") bom.push("Contactor(s), thermal overload relay(s), float switches, HOA selector, alarm buzzer");
  if (input.category === "distribution_panel") bom.push("Outgoing MCCBs/MCBs, busbar, neutral bar, earth bar");
  if (input.category === "motor_starter") bom.push("Starter contactors, overload relay, control transformer if required");
  input.loads.forEach((load) => bom.push(`${load.quantity} x feeder(s) for ${load.name} (${load.rating})`));
  return bom;
}

function buildNotes() {
  return [
    "Final breaker sizes, short-circuit ratings, cable sizes, and settings must be verified against project standards and nameplate data.",
    "This generator produces concept-level execution drawings intended as a fast engineering starting point.",
    "For production deployment, project CRUD and user roles should be backed by Postgres with Row Level Security."
  ];
}

function buildWarnings(input: DiagramRequest) {
  const warnings: string[] = [];
  if (!input.utilityAvailable && !input.generatorAvailable && !input.solarAvailable) warnings.push("No source selected. At least one power source should be enabled.");
  if (input.category === "solar_hybrid" && !input.solarAvailable) warnings.push("Solar hybrid template selected but solar source is disabled.");
  if (input.category === "ats_changeover" && (!input.utilityAvailable || !input.generatorAvailable)) warnings.push("ATS/changeover usually requires both utility and generator sources.");
  return warnings;
}

function buildSingleLineSvg(input: DiagramRequest) {
  const sources: string[] = [];
  if (input.utilityAvailable) sources.push("UTILITY");
  if (input.generatorAvailable) sources.push("GENERATOR");
  if (input.solarAvailable) sources.push("PV / PCS");
  if (input.batteryAvailable) sources.push("BATTERY");

  const sourceBoxes = sources.map((source, index) => {
    const x = 40 + index * 170;
    return `
      <rect x="${x}" y="50" width="140" height="50" rx="12" fill="#0d3b66" />
      <text x="${x + 70}" y="80" text-anchor="middle" fill="white" font-size="15" font-family="Arial">${source}</text>
      <line x1="${x + 70}" y1="100" x2="${x + 70}" y2="150" stroke="#0d3b66" stroke-width="3" />
    `;
  }).join("");

  const loadRows = input.loads.map((load, index) => {
    const y = 260 + index * 70;
    return `
      <line x1="430" y1="210" x2="430" y2="${y - 10}" stroke="#0d3b66" stroke-width="2" />
      <line x1="430" y1="${y}" x2="560" y2="${y}" stroke="#0d3b66" stroke-width="2" />
      <rect x="560" y="${y - 22}" width="240" height="44" rx="10" fill="#f6f9fc" stroke="#7b8ca4" />
      <text x="680" y="${y - 2}" text-anchor="middle" fill="#102a43" font-size="14" font-family="Arial">${load.name} — ${load.quantity} × ${load.rating}</text>
    `;
  }).join("");

  const mid = 110 + ((sources.length - 1) * 170) / 2;

  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="900" height="${320 + input.loads.length * 70}" viewBox="0 0 900 ${320 + input.loads.length * 70}">
    <rect width="100%" height="100%" fill="#ffffff"/>
    <text x="40" y="28" fill="#102a43" font-size="22" font-family="Arial" font-weight="bold">iCOOL — Single Line Diagram</text>
    <text x="40" y="48" fill="#486581" font-size="13" font-family="Arial">${escapeXml(input.projectName)} | ${beautify(input.category)}</text>
    ${sourceBoxes}
    <line x1="110" y1="150" x2="${110 + (sources.length - 1) * 170}" y2="150" stroke="#0d3b66" stroke-width="3" />
    <line x1="${mid}" y1="150" x2="${mid}" y2="210" stroke="#0d3b66" stroke-width="3" />
    <rect x="320" y="185" width="220" height="50" rx="12" fill="#1d4ed8" />
    <text x="430" y="216" text-anchor="middle" fill="white" font-size="16" font-family="Arial">MAIN BUS / CHANGEOVER</text>
    ${loadRows}
  </svg>`;
}

function buildControlSvg(input: DiagramRequest) {
  const title = input.category === "pump_control" ? "Control Ladder — Pump Logic" : "Control Overview";
  const rows = [
    "POWER HEALTHY",
    input.category === "pump_control" ? "AUTO MODE + FLOAT DEMAND" : "SOURCE AVAILABILITY / ENABLE",
    input.category === "pump_control" ? "DUTY / STANDBY SELECTION" : "INTERLOCK / TRANSFER PERMISSIVE",
    input.category === "pump_control" ? "K1 / K2 COILS + ALARM" : "OUTPUT CONTACTORS / COMMANDS"
  ];

  const rungSvg = rows.map((row, index) => {
    const y = 70 + index * 70;
    return `
      <line x1="70" y1="${y}" x2="740" y2="${y}" stroke="#334e68" stroke-width="2"/>
      <line x1="120" y1="${y}" x2="120" y2="${y - 18}" stroke="#334e68" stroke-width="2"/>
      <line x1="160" y1="${y}" x2="160" y2="${y - 18}" stroke="#334e68" stroke-width="2"/>
      <rect x="200" y="${y - 24}" width="230" height="48" rx="8" fill="#eef2ff" stroke="#5b6c8f"/>
      <text x="315" y="${y + 5}" text-anchor="middle" fill="#102a43" font-size="14" font-family="Arial">${row}</text>
      <circle cx="650" cy="${y}" r="20" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>
      <text x="650" y="${y + 5}" text-anchor="middle" fill="#102a43" font-size="12" font-family="Arial">OUT</text>
    `;
  }).join("");

  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="820" height="380" viewBox="0 0 820 380">
    <rect width="100%" height="100%" fill="#ffffff"/>
    <text x="40" y="28" fill="#102a43" font-size="22" font-family="Arial" font-weight="bold">iCOOL — ${title}</text>
    <line x1="50" y1="50" x2="50" y2="340" stroke="#334e68" stroke-width="4"/>
    <line x1="770" y1="50" x2="770" y2="340" stroke="#334e68" stroke-width="4"/>
    ${rungSvg}
  </svg>`;
}

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (ch) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[ch]!));
}
function beautify(value: string) { return value.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase()); }
