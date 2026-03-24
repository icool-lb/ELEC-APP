export type ProjectCategory =
  | "pump_control"
  | "motor_starter"
  | "ats_changeover"
  | "solar_hybrid"
  | "distribution_panel";

export interface DiagramRequest {
  projectName: string;
  clientName: string;
  category: ProjectCategory;
  supplyVoltage: string;
  phase: "single" | "three";
  generatorAvailable: boolean;
  utilityAvailable: boolean;
  solarAvailable: boolean;
  batteryAvailable: boolean;
  loads: Array<{
    name: string;
    quantity: number;
    rating: string;
  }>;
  controlNarrative: string;
}

export interface GenerationResult {
  summary: string[];
  billOfMaterials: string[];
  notes: string[];
  warnings: string[];
  singleLineSvg: string;
  controlSvg: string;
}

export interface CableSizingInput {
  current: number;
  length: number;
  voltage: number;
  phase: "single" | "three";
  copper: boolean;
  allowableVoltageDropPercent: number;
}

export interface SolarHybridInput {
  dailyLoadKwh: number;
  pvKw: number;
  batteryKwh: number;
  utilityAvailable: boolean;
  generatorAvailable: boolean;
}
