import type { ICacheService } from '../interfaces/ICacheService';
import type { ISatelliteRepository } from '../interfaces/ISatelliteRepository';
import type { Satellite } from '../types/models';

const SAT_KEY = 'satellite:';
const SAT_LIST = 'satellites:all';
const SAT_NORAD = 'satellite:norad:';

class SatRepo implements ISatelliteRepository {
  constructor(private readonly cache: ICacheService) {}

  private getSatelliteKey(id: string): string {
    return `${SAT_KEY}${id}`;
  }

  private getNoradIndexKey(noradId: string): string {
    return `${SAT_NORAD}${noradId}`;
  }

  async getAll(): Promise<Satellite[]> {
    try {
      const satelliteIds = await this.cache.keys(`${SAT_KEY}*`);
      const satellites: Satellite[] = [];

      for (const key of satelliteIds) {
        if (key === SAT_LIST || key.includes(SAT_NORAD)) {
          continue;
        }
        const data = await this.cache.get(key);
        if (data) {
          satellites.push(JSON.parse(data) as Satellite);
        }
      }

      return satellites;
    } catch {
      return [];
    }
  }

  async getById(id: string): Promise<Satellite | undefined> {
    try {
      const data = await this.cache.get(this.getSatelliteKey(id));
      return data ? (JSON.parse(data) as Satellite) : undefined;
    } catch {
      return undefined;
    }
  }

  async getByNoradId(noradId: string): Promise<Satellite | undefined> {
    try {
      const satelliteId = await this.cache.get(this.getNoradIndexKey(noradId));
      if (!satelliteId) {
        return undefined;
      }

      return await this.getById(satelliteId);
    } catch {
      return undefined;
    }
  }

  async add(satellite: Satellite): Promise<void> {
    try {
      await this.cache.set(this.getSatelliteKey(satellite.id), JSON.stringify(satellite));
      await this.cache.set(this.getNoradIndexKey(satellite.noradId), satellite.id);
    } catch (err) {
      console.error('Failed to add satellite:', err);
    }
  }

  async update(id: string, updates: Partial<Satellite>): Promise<Satellite | null> {
    try {
      const existing = await this.getById(id);
      if (!existing) {
        return null;
      }

      const updated: Satellite = {
        ...existing,
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      await this.cache.set(this.getSatelliteKey(id), JSON.stringify(updated));

      if (updates.noradId && updates.noradId !== existing.noradId) {
        await this.cache.del(this.getNoradIndexKey(existing.noradId));
        await this.cache.set(this.getNoradIndexKey(updates.noradId), id);
      }

      return updated;
    } catch {
      return null;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const existing = await this.getById(id);
      if (!existing) {
        return false;
      }

      await this.cache.del(this.getSatelliteKey(id));
      await this.cache.del(this.getNoradIndexKey(existing.noradId));

      return true;
    } catch {
      return false;
    }
  }

  async exists(noradId: string): Promise<boolean> {
    try {
      const satelliteId = await this.cache.get(this.getNoradIndexKey(noradId));
      return satelliteId !== null;
    } catch {
      return false;
    }
  }

  async count(): Promise<number> {
    try {
      const keys = await this.cache.keys(`${SAT_KEY}*`);
      const satelliteKeys = keys.filter(
        (key: string) => !key.includes(SAT_LIST) && !key.includes(SAT_NORAD),
      );
      return satelliteKeys.length;
    } catch {
      return 0;
    }
  }
}

import redisAdapter from '../infrastructure/RedisAdapter';
export default new SatRepo(redisAdapter);
