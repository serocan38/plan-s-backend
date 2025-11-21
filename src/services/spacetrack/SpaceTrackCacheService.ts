import { CACHE_KEYS, CACHE_TTL } from '../../constants/cache';
import redisAdapter from '../../infrastructure/RedisAdapter';
import type { ICacheService } from '../../interfaces/ICacheService';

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

class SpaceTrackCacheService {
  constructor(private cache: ICacheService) {}

  private getTLECacheKey(noradId: string): string {
    return `${CACHE_KEYS.TLE_PREFIX}${noradId}`;
  }

  private getSearchCacheKey(name: string): string {
    return `${CACHE_KEYS.SEARCH_PREFIX}${name.toLowerCase()}`;
  }

  async getCachedTLE(noradId: string): Promise<TLE | null> {
    try {
      const cached = await this.cache.get(this.getTLECacheKey(noradId));
      if (cached) {
        return JSON.parse(cached) as TLE;
      }

      return null;
    } catch (_) {
      return null;
    }
  }

  async cacheTLE(noradId: string, tle: TLE): Promise<void> {
    try {
      await this.cache.setex(this.getTLECacheKey(noradId), CACHE_TTL.TLE, JSON.stringify(tle));
    } catch {
      console.error(`Failed to cache TLE for NORAD ID ${noradId}`);
    }
  }

  async getCachedSearchResults(name: string): Promise<SpaceTrackGP[] | null> {
    try {
      const cached = await this.cache.get(this.getSearchCacheKey(name));
      if (cached) {
        return JSON.parse(cached) as SpaceTrackGP[];
      }
      return null;
    } catch (_) {
      return null;
    }
  }

  async cacheSearchResults(name: string, results: SpaceTrackGP[]): Promise<void> {
    try {
      await this.cache.setex(
        this.getSearchCacheKey(name),
        CACHE_TTL.SEARCH,
        JSON.stringify(results),
      );
    } catch {
      console.error(`Failed to cache search results for ${name}`);
    }
  }

  async clearTLECache(): Promise<void> {
    const keys = await this.cache.keys(`${CACHE_KEYS.TLE_PREFIX}*`);
    if (keys.length > 0) {
      await this.cache.del(...keys);
    }
  }

  async clearSearchCache(): Promise<void> {
    const keys = await this.cache.keys(`${CACHE_KEYS.SEARCH_PREFIX}*`);
    if (keys.length > 0) {
      await this.cache.del(...keys);
    }
  }
}

export default new SpaceTrackCacheService(redisAdapter);
