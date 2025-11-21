import type { AxiosInstance } from 'axios';
import type { ISpaceTrackAuthService } from '../../interfaces/ISpaceTrackService';

export class SpaceTrackAuthService implements ISpaceTrackAuthService {
  private cookies: string = '';

  constructor(
    private readonly client: AxiosInstance,
    readonly _baseURL: string,
  ) {}

  async login(username: string, password: string): Promise<void> {
    try {
      const response = await this.client.post(
        '/ajaxauth/login',
        new URLSearchParams({
          identity: username,
          password: password,
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      if (response.data && typeof response.data === 'object' && 'Login' in response.data) {
        if (response.data.Login === 'Failed') {
          throw new Error('Space-Track credentials are invalid');
        }
      }

      const cookies = response.headers['set-cookie'];
      if (cookies && cookies.length > 0) {
        this.cookies = cookies
          .map((cookie) => cookie.split(';')[0].trim())
          .filter((c) => c)
          .join('; ');
      }
    } catch (_) {
      throw new Error('Space-Track authentication failed');
    }
  }

  logout(): void {
    this.cookies = '';
  }

  isLoggedIn(): boolean {
    return this.cookies !== '';
  }

  getCookie(): string {
    return this.cookies;
  }
}
