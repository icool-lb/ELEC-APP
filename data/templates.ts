import { DiagramRequest } from "@/types/project";

export const defaultProjects: DiagramRequest[] = [
  {
    projectName: "Dual Pump Duty Standby Panel",
    clientName: "Internal Demo",
    category: "pump_control",
    supplyVoltage: "220 VAC",
    phase: "single",
    generatorAvailable: false,
    utilityAvailable: true,
    solarAvailable: false,
    batteryAvailable: false,
    loads: [
      { name: "Pump 1", quantity: 1, rating: "1 HP" },
      { name: "Pump 2", quantity: 1, rating: "1 HP" }
    ],
    controlNarrative:
      "Two single-phase pumps duty-standby with floats, overload protection, alternation every cycle, high-high alarm, auto/manual."
  },
  {
    projectName: "Solar Hybrid Main Panel",
    clientName: "iCOOL Demo",
    category: "solar_hybrid",
    supplyVoltage: "400/230 VAC",
    phase: "three",
    generatorAvailable: true,
    utilityAvailable: true,
    solarAvailable: true,
    batteryAvailable: true,
    loads: [
      { name: "Essential DB", quantity: 1, rating: "80 kW" },
      { name: "HVAC Feeders", quantity: 1, rating: "45 kW" },
      { name: "Lighting", quantity: 1, rating: "12 kW" }
    ],
    controlNarrative:
      "Hybrid solar system with utility, generator, PCS/inverter, battery rack, AC protection, changeover, metering, SPD, and essential/non-essential segregation."
  },
  {
    projectName: "ATS Generator Changeover",
    clientName: "Commercial Building",
    category: "ats_changeover",
    supplyVoltage: "400/230 VAC",
    phase: "three",
    generatorAvailable: true,
    utilityAvailable: true,
    solarAvailable: false,
    batteryAvailable: false,
    loads: [
      { name: "Main MDB", quantity: 1, rating: "250 A" }
    ],
    controlNarrative:
      "Automatic transfer switch with mains failure sensing, generator start command, return delay, mechanical/electrical interlocking, manual bypass."
  }
];
