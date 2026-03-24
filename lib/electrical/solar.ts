import { SolarHybridInput } from "@/types/project";

export function summarizeSolarHybrid(input: SolarHybridInput) {
  const autonomyHours = input.dailyLoadKwh > 0 ? (input.batteryKwh / (input.dailyLoadKwh / 24)) : 0;
  const pvCoveragePercent = input.dailyLoadKwh > 0 ? (input.pvKw * 5 / input.dailyLoadKwh) * 100 : 0;

  return {
    estimatedAutonomyHours: round(autonomyHours),
    estimatedDailyPvEnergyKwh: round(input.pvKw * 5),
    estimatedCoveragePercent: round(Math.min(pvCoveragePercent, 100)),
    architecture: [
      input.utilityAvailable ? "Utility grid incomer" : null,
      input.generatorAvailable ? "Generator incomer with ATS" : null,
      "Hybrid inverter / PCS",
      input.batteryKwh > 0 ? "Battery storage rack" : null,
      input.pvKw > 0 ? "PV combiner + DC isolator + SPD" : null,
      "Critical load output board"
    ].filter(Boolean)
  };
}

function round(v: number) { return Math.round(v * 100) / 100; }
