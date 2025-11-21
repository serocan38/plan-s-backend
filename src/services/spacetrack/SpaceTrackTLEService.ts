import type { AxiosInstance } from 'axios';
import type {
  ISpaceTrackAuthService,
  ISpaceTrackCacheService,
  ISpaceTrackTLEService,
  SpaceTrackGP,
  TLE,
} from '../../interfaces/ISpaceTrackService';
import { RetryPresets } from '../../utils/RetryManager';

export class SpaceTrackTLEService implements ISpaceTrackTLEService {
  constructor(
    private readonly client: AxiosInstance,
    private readonly authService: ISpaceTrackAuthService,
    private readonly cacheService: ISpaceTrackCacheService,
  ) {}

  async getTLEByNoradId(noradId: string, username?: string, password?: string): Promise<TLE> {
    const cached = await this.cacheService.getCachedTLE(noradId);
    if (cached) {
      return cached;
    }

    if (username && password) {
      await this.authService.login(username, password);
    }

    const queryUrl = `/basicspacedata/query/class/gp/NORAD_CAT_ID/${noradId}/orderby/EPOCH%20desc/limit/1/format/json`;

    try {
      const response = await this.client.get<SpaceTrackGP[]>(queryUrl, {
        headers: this.authService.isLoggedIn() ? { Cookie: this.authService.getCookie() } : {},
      });

      if (!response.data || response.data.length === 0) {
        throw new Error(`No TLE found for NORAD ID: ${noradId}`);
      }

      const tleData = response.data[0];
      const tle: TLE = {
        line1: tleData.TLE_LINE1,
        line2: tleData.TLE_LINE2,
        epoch: tleData.EPOCH,
      };

      await this.cacheService.cacheTLE(noradId, tle);

      return tle;
    } catch (error: unknown) {
      // 401 hatası alındıysa ve credentials varsa, re-login dene
      if (
        error &&
        typeof error === 'object' &&
        'response' in error &&
        error.response &&
        typeof error.response === 'object' &&
        'status' in error.response &&
        error.response.status === 401 &&
        username &&
        password
      ) {
        // Cookie expire olmuş, yeniden login yap
        this.authService.logout();
        await this.authService.login(username, password);

        // Tekrar dene
        const retryResponse = await this.client.get<SpaceTrackGP[]>(queryUrl, {
          headers: { Cookie: this.authService.getCookie() },
        });

        if (!retryResponse.data || retryResponse.data.length === 0) {
          throw new Error(`No TLE found for NORAD ID: ${noradId}`);
        }

        const tleData = retryResponse.data[0];
        const tle: TLE = {
          line1: tleData.TLE_LINE1,
          line2: tleData.TLE_LINE2,
          epoch: tleData.EPOCH,
        };

        await this.cacheService.cacheTLE(noradId, tle);
        return tle;
      }

      throw new Error(
        `Failed to fetch TLE for NORAD ID ${noradId}: ${
          error && typeof error === 'object' && 'message' in error ? error.message : 'Unknown error'
        }`,
      );
    }
  }

  async getAllSatellites(username: string, password: string, limit = 100): Promise<SpaceTrackGP[]> {
    return RetryPresets.api.execute(async () => {
      if (!this.authService.isLoggedIn()) {
        await this.authService.login(username, password);
      }

      const queryUrl = `/basicspacedata/query/class/gp/decay_date/null-val/orderby/EPOCH%20desc/limit/${limit}/format/json`;

      const response = await this.client.get<SpaceTrackGP[]>(queryUrl, {
        headers: this.authService.isLoggedIn() ? { Cookie: this.authService.getCookie() } : {},
      });

      return response.data || [];
    }, `Fetch ${limit} active satellites`);
  }

  async searchByName(name: string, username?: string, password?: string): Promise<SpaceTrackGP[]> {
    const cached = await this.cacheService.getCachedSearchResults(name);
    if (cached) {
      return cached;
    }

    if (username && password && !this.authService.isLoggedIn()) {
      await this.authService.login(username, password);
    }

    try {
      const queryUrl = `/basicspacedata/query/class/gp/OBJECT_NAME/~~${encodeURIComponent(name)}/orderby/OBJECT_NAME/limit/20/format/json`;

      const response = await this.client.get<SpaceTrackGP[]>(queryUrl, {
        headers: this.authService.isLoggedIn() ? { Cookie: this.authService.getCookie() } : {},
      });

      const results = response.data || [];

      await this.cacheService.cacheSearchResults(name, results);

      return results;
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { status: number } };
        if (axiosError.response?.status === 401 && username && password) {
          this.authService.logout();
          await this.authService.login(username, password);

          const queryUrl = `/basicspacedata/query/class/gp/OBJECT_NAME/~~${encodeURIComponent(name)}/orderby/OBJECT_NAME/limit/20/format/json`;
          const response = await this.client.get<SpaceTrackGP[]>(queryUrl, {
            headers: this.authService.isLoggedIn() ? { Cookie: this.authService.getCookie() } : {},
          });

          const results = response.data || [];
          await this.cacheService.cacheSearchResults(name, results);
          return results;
        }
      }

      return [];
    }
  }
}
