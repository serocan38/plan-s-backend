import axios from 'axios';
import { GlobalConfig } from '../../config/globalConfig';
import redisAdapter from '../../infrastructure/RedisAdapter';
import { SpaceTrackAuthService } from './SpaceTrackAuthService';
import { SpaceTrackTLECacheService } from './SpaceTrackTLECacheService';
import { SpaceTrackTLEService } from './SpaceTrackTLEService';

const client = axios.create({
  baseURL: GlobalConfig.spaceTrack.baseUrl,
  timeout: 30000,
});

const authService = new SpaceTrackAuthService(client, GlobalConfig.spaceTrack.baseUrl);
const cacheService = new SpaceTrackTLECacheService(redisAdapter);
const tleService = new SpaceTrackTLEService(client, authService, cacheService);

export {
  authService as spaceTrackAuthService,
  cacheService as spaceTrackCacheService,
  tleService as spaceTrackTLEService,
};

export type {
  ISpaceTrackAuthService,
  ISpaceTrackCacheService,
  ISpaceTrackTLEService,
} from '../../interfaces/ISpaceTrackService';
