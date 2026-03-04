export interface Guideline {
  title: string;
  text: string;
}

export interface RegionGuidelinesResponse {
  regionId: string;
  regionName: string;
  timeToShelterSeconds: number;
  guidelines: Guideline[];
  updatedAt: string;
}
