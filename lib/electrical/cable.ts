import { CableSizingInput } from "@/types/project";

const COPPER_TABLE = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];
const ALUMINUM_TABLE = [10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300];

const AMPACITY_CU: Record<number, number> = {
  1.5: 18, 2.5: 24, 4: 32, 6: 41, 10: 57, 16: 76, 25: 101, 35: 125, 50: 150,
  70: 192, 95: 232, 120: 269, 150: 309, 185: 353, 240: 415
};

const AMPACITY_AL: Record<number, number> = {
  10: 43, 16: 57, 25: 76, 35: 94, 50: 113, 70: 145, 95: 175, 120: 202, 150: 230,
  185: 262, 240: 309, 300: 353
};

export function calculateCable(input: CableSizingInput) {
  const table = input.copper ? COPPER_TABLE : ALUMINUM_TABLE;
  const ampacity = input.copper ? AMPACITY_CU : AMPACITY_AL;
  const resistivity = input.copper ? 0.0175 : 0.0282;

  let selected = table[table.length - 1];

  for (const size of table) {
    const currentPass = input.current <= ampacity[size];
    const vd = calcVoltageDrop(size, input.current, input.length, input.voltage, input.phase, resistivity);
    const vdPass = vd.percent <= input.allowableVoltageDropPercent;

    if (currentPass && vdPass) {
      selected = size;
      break;
    }
  }

  const drop = calcVoltageDrop(selected, input.current, input.length, input.voltage, input.phase, resistivity);

  return {
    recommendedSizeMm2: selected,
    estimatedVoltageDropV: round(drop.volts),
    estimatedVoltageDropPercent: round(drop.percent),
    estimatedAmpacityA: ampacity[selected] ?? null,
    conductor: input.copper ? "Copper" : "Aluminum"
  };
}

function calcVoltageDrop(
  size: number,
  current: number,
  length: number,
  voltage: number,
  phase: "single" | "three",
  resistivity: number
) {
  const resistance = resistivity / size;
  const factor = phase === "single" ? 2 : Math.sqrt(3);
  const volts = factor * current * length * resistance;
  const percent = (volts / voltage) * 100;
  return { volts, percent };
}

function round(v: number) {
  return Math.round(v * 100) / 100;
}
