export interface TLE {
  line1: string;
  line2: string;
  epoch: string;
}

export interface SpaceTrackGP {
  OBJECT_NAME: string;
  NORAD_CAT_ID: string;
  EPOCH: string;
  MEAN_MOTION: number;
  ECCENTRICITY: number;
  INCLINATION: number;
  RA_OF_ASC_NODE: number;
  ARG_OF_PERICENTER: number;
  MEAN_ANOMALY: number;
  TLE_LINE1: string;
  TLE_LINE2: string;
  OBJECT_TYPE?: string;
  RCS_SIZE?: string;
  COUNTRY_CODE?: string;
  LAUNCH_DATE?: string;
  SITE?: string;
  DECAY_DATE?: string | null;
}

export interface ISpaceTrackAuthService {
  login(username: string, password: string): Promise<void>;
  logout(): void;
  isLoggedIn(): boolean;
  getCookie(): string;
}

export interface ISpaceTrackTLEService {
  getTLEByNoradId(noradId: string, username?: string, password?: string): Promise<TLE>;
  getAllSatellites(username: string, password: string, limit: number): Promise<SpaceTrackGP[]>;
  searchByName(name: string, username?: string, password?: string): Promise<SpaceTrackGP[]>;
}

export interface ISpaceTrackCacheService {
  getCachedTLE(noradId: string): Promise<TLE | null>;
  cacheTLE(noradId: string, tle: TLE): Promise<void>;
  getCachedSearchResults(name: string): Promise<SpaceTrackGP[] | null>;
  cacheSearchResults(name: string, results: SpaceTrackGP[]): Promise<void>;
}
