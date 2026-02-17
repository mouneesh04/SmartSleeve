export type LiveExpansionData = {
  time: string;
  expansion: number;
}[];

export type WeeklyStrainData = {
  day: string;
  strain: number;
}[];

export type Alert = {
  id: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  muscleZone: string;
  message: string;
  timestamp: string;
};

export type MuscleHeatmapData = {
  [key: string]: number; // muscle_zone: severity
};
