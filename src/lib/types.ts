export type LiveExpansionData = {
  time: string;
  expansion: number;
}[];

export type WeeklyStrainData = {
  day: string;
  strain: number;
}[];

export type Alert = {
  id: string;
  userId: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  muscleZone: string;
  message: string;
  timestamp: any; // Can be string or Firestore Timestamp
};

export type SensorReading = {
  id: string;
  userId: string;
  muscleZone: string;
  expansionValue: number;
  tiltValue: number;
  pressureValue: number;
  severityScore: number;
  timestamp: any;
};

export type UserBaselineData = {
  id: string;
  userId: string;
  optimalExpansion: number;
  optimalTilt: number;
  optimalPressure: number;
  createdAt: any;
};

export type MuscleHeatmapData = {
  [key: string]: number; // muscle_zone: severity
};
