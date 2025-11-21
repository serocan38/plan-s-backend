export type GlobalConfigType = {
  port: number;
  nodeEnv: 'development' | 'production' | 'test';
  corsOrigin: string[];
  spaceTrack: {
    baseUrl: string;
    username: string;
    password: string;
  };
  jwt: {
    secret: string;
    expiresIn: string;
  };
  redis: {
    host: string;
    port: number;
    password?: string;
  };
};
