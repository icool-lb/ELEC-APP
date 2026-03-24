const DIGIT_MAP: Record<string, number> = {
  black: 0, brown: 1, red: 2, orange: 3, yellow: 4, green: 5, blue: 6, violet: 7, grey: 8, white: 9
};

const MULTIPLIER_MAP: Record<string, number> = {
  silver: 0.01, gold: 0.1, black: 1, brown: 10, red: 100, orange: 1000, yellow: 10000,
  green: 100000, blue: 1000000, violet: 10000000, grey: 100000000, white: 1000000000
};

const TOLERANCE_MAP: Record<string, string> = {
  brown: "±1%", red: "±2%", green: "±0.5%", blue: "±0.25%", violet: "±0.1%", grey: "±0.05%", gold: "±5%", silver: "±10%"
};

export function decodeResistor(bands: string[]) {
  const normalized = bands.map((b) => b.trim().toLowerCase());
  const count = normalized.length;
  if (count < 4 || count > 6) return { error: "Use 4, 5, or 6 bands." };

  const sigDigits = count === 4 ? 2 : 3;
  const digits = normalized.slice(0, sigDigits).map((b) => DIGIT_MAP[b]);
  if (digits.some((d) => d === undefined)) return { error: "Invalid digit color detected." };

  const multiplier = MULTIPLIER_MAP[normalized[sigDigits]];
  const tolerance = TOLERANCE_MAP[normalized[sigDigits + 1]] ?? "Unknown";
  if (multiplier === undefined) return { error: "Invalid multiplier color detected." };

  const significant = Number(digits.join(""));
  const value = significant * multiplier;
  return {
    resistanceOhms: value,
    humanReadable: humanize(value),
    tolerance,
    temperatureCoefficientBand: count === 6 ? normalized[5] : null
  };
}

function humanize(value: number) {
  if (value >= 1000000) return `${round(value / 1000000)} MΩ`;
  if (value >= 1000) return `${round(value / 1000)} kΩ`;
  return `${round(value)} Ω`;
}
function round(v: number) { return Math.round(v * 100) / 100; }
