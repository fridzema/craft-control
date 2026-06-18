export interface MachineRepo {
  name: string;
  path: string;
  lastCommit?: string; // ISO
  status: string; // activityStatus result
  remote?: string;
  fileCount: number;
  languages: Record<string, number>;
  hasTests: boolean;
  readmeWords: number;
  readmeTier: string;
}

export interface GhRepo {
  name: string;
  isPrivate: boolean;
  isFork: boolean;
  isArchived: boolean;
  primaryLanguage?: string;
  pushedAt?: string; // ISO
  stars: number;
  diskUsage: number;
  status: string; // activityStatus result
}
