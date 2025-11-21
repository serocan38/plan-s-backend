import cron from 'node-cron';
import { GlobalConfig } from '../config/globalConfig';
import spaceTrackCatalogRepository from '../repositories/SpaceTrackCatalogRepository';
import { spaceTrackTLEService } from '../services/spacetrack';

const CONFIG = {
  SATELLITE_LIMIT: 1000,
  RATE_LIMIT_MS: 1000,
};

const DEFAULT_SATELLITES = [
  { noradId: '25544', name: 'ISS (ZARYA)' },
  { noradId: '20580', name: 'HST (Hubble Space Telescope)' },
  { noradId: '43013', name: 'TIANHE (Chinese Space Station)' },
  { noradId: '48274', name: 'STARLINK-1007' },
  { noradId: '33591', name: 'NOAA 19' },
  { noradId: '37820', name: 'ENVISAT' },
  { noradId: '28654', name: 'GPS BIIR-13 (NAVSTAR 61)' },
  { noradId: '40128', name: 'SOYUZ-MS 14' },
  { noradId: '27424', name: 'GOES 13' },
  { noradId: '41866', name: 'GAOFEN 9' },
];

async function saveDefaultSatellites(username: string, password: string): Promise<void> {
  for (const { noradId, name } of DEFAULT_SATELLITES) {
    try {
      const existing = await spaceTrackCatalogRepository.getByNoradId(noradId);

      if (existing) {
        continue;
      }

      const tle = await spaceTrackTLEService.getTLEByNoradId(noradId, username, password);

      await spaceTrackCatalogRepository.upsert({
        noradId,
        name,
        tle,
        lastUpdated: new Date().toISOString(),
      });

      await new Promise((resolve) => setTimeout(resolve, CONFIG.RATE_LIMIT_MS));
    } catch {
      console.error(`Failed to save default satellite NORAD ID ${noradId}`);
    }
  }
}

async function updateCatalogTLEs() {
  let successCount = 0;
  let failCount = 0;

  const { username, password } = GlobalConfig.spaceTrack;

  try {
    const satellites = await spaceTrackTLEService.getAllSatellites(
      username,
      password,
      CONFIG.SATELLITE_LIMIT,
    );

    for (const satData of satellites) {
      try {
        const { NORAD_CAT_ID: noradId, OBJECT_NAME: name, TLE_LINE1, TLE_LINE2, EPOCH } = satData;

        const tle = {
          line1: TLE_LINE1,
          line2: TLE_LINE2,
          epoch: EPOCH,
        };

        await spaceTrackCatalogRepository.upsert({
          noradId,
          name,
          tle,
          lastUpdated: new Date().toISOString(),
        });

        successCount++;

        if ((successCount + failCount) % 10 === 0) {
          await new Promise((resolve) => setTimeout(resolve, CONFIG.RATE_LIMIT_MS));
        }
      } catch (_) {
        failCount++;
      }
    }
  } catch {
    console.error(`Failed to update catalog TLEs fail count: ${failCount}`);
  }

  await saveDefaultSatellites(username, password);
}

export async function initTLEUpdateJob() {
  const currentCount = await spaceTrackCatalogRepository.count();

  if (currentCount < 100) {
    updateCatalogTLEs().catch(() => {
      console.error('Initial TLE update failed');
    });
  }

  cron.schedule('0 0,8,16 * * *', () => {
    updateCatalogTLEs().catch(() => {
      console.error('Scheduled catalog update failed');
    });
  });
}
