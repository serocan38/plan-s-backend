import type { ICacheService } from '../interfaces/ICacheService';

export interface CatalogSatellite {
  noradId: string;
  name: string;
  tle: {
    line1: string;
    line2: string;
    epoch: string;
  };
  lastUpdated: string;
}

const CAT_PREFIX = 'catalog:satellite:';

class CatalogRepo {
  constructor(private readonly cache: ICacheService) {}

  private getCatalogKey(noradId: string): string {
    return `${CAT_PREFIX}${noradId}`;
  }

  async getAll(): Promise<CatalogSatellite[]> {
    try {
      const catalogKeys = await this.cache.keys(`${CAT_PREFIX}*`);
      const satellites: CatalogSatellite[] = [];

      for (const key of catalogKeys) {
        const data = await this.cache.get(key);
        if (data) {
          satellites.push(JSON.parse(data) as CatalogSatellite);
        }
      }

      return satellites;
    } catch {
      return [];
    }
  }

  async searchByName(searchTerm: string): Promise<CatalogSatellite[]> {
    try {
      const allSatellites = await this.getAll();
      const searchLower = searchTerm.toLowerCase();

      return allSatellites.filter(
        (sat) => sat.name.toLowerCase().includes(searchLower) || sat.noradId.includes(searchTerm),
      );
    } catch {
      return [];
    }
  }

  async getByNoradId(noradId: string): Promise<CatalogSatellite | null> {
    try {
      const data = await this.cache.get(this.getCatalogKey(noradId));
      return data ? (JSON.parse(data) as CatalogSatellite) : null;
    } catch {
      return null;
    }
  }

  async upsert(satellite: CatalogSatellite): Promise<void> {
    try {
      await this.cache.set(this.getCatalogKey(satellite.noradId), JSON.stringify(satellite));
    } catch {
      console.error(`Failed to upsert satellite NORAD ID ${satellite.noradId}`);
    }
  }

  async bulkUpsert(satellites: CatalogSatellite[]): Promise<void> {
    try {
      for (const satellite of satellites) {
        await this.upsert(satellite);
      }
    } catch (err) {
      console.error('Failed to bulk upsert satellites:', err);
    }
  }

  async count(): Promise<number> {
    try {
      const keys = await this.cache.keys(`${CAT_PREFIX}*`);
      return keys.length;
    } catch {
      return 0;
    }
  }

  async clear(): Promise<void> {
    try {
      const keys = await this.cache.keys(`${CAT_PREFIX}*`);
      for (const key of keys) {
        await this.cache.del(key);
      }
    } catch (err) {
      console.error('Failed to clear catalog cache:', err);
    }
  }
}

import redisAdapter from '../infrastructure/RedisAdapter';
export default new CatalogRepo(redisAdapter);
