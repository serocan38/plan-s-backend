import type { Satellite } from '../types/models';

export interface ISatelliteRepository {
  getAll(): Promise<Satellite[]>;
  getById(id: string): Promise<Satellite | undefined>;
  getByNoradId(noradId: string): Promise<Satellite | undefined>;
  add(satellite: Satellite): Promise<void>;
  update(id: string, updates: Partial<Satellite>): Promise<Satellite | null>;
  delete(id: string): Promise<boolean>;
  exists(noradId: string): Promise<boolean>;
  count(): Promise<number>;
}
