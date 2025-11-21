import type { ICacheService } from '../../interfaces/ICacheService';
import type {
  ISpaceTrackCacheService,
  SpaceTrackGP,
  TLE,
} from '../../interfaces/ISpaceTrackService';

export class SpaceTrackTLECacheService implements ISpaceTrackCacheService {
  private readonly TLE_CACHE_DURATION = 24 * 60 * 60; // 24 hours
  private readonly SEARCH_CACHE_DURATION = 12 * 60 * 60; // 12 hours
  constructor(private readonly cacheService: ICacheService) {}

  private getTLECacheKey(noradId: string): string {
    return `tle:${noradId}`;
  }

  private getSearchCacheKey(name: string): string {
    return `search:${name.toLowerCase()}`;
  }

  async getCachedTLE(noradId: string): Promise<TLE | null> {
    try {
      const cached = await this.cacheService.get(this.getTLECacheKey(noradId));
      if (cached) {
        return JSON.parse(cached) as TLE;
      }
      return null;
    } catch {
      return null;
    }
  }

  async cacheTLE(noradId: string, tle: TLE): Promise<void> {
    try {
      await this.cacheService.setex(
        this.getTLECacheKey(noradId),
        this.TLE_CACHE_DURATION,
        JSON.stringify(tle),
      );
    } catch {}
  }

  async getCachedSearchResults(name: string): Promise<SpaceTrackGP[] | null> {
    try {
      const cached = await this.cacheService.get(this.getSearchCacheKey(name));
      if (cached) {
        return JSON.parse(cached) as SpaceTrackGP[];
      }
      return null;
    } catch {
      return null;
    }
  }

  async cacheSearchResults(name: string, results: SpaceTrackGP[]): Promise<void> {
    try {
      await this.cacheService.setex(
        this.getSearchCacheKey(name),
        this.SEARCH_CACHE_DURATION,
        JSON.stringify(results),
      );
    } catch {}
  }
}
