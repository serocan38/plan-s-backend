import * as satellite from 'satellite.js';

export interface GroundLocation {
  latitude: number;
  longitude: number;
  altitude: number;
}

export interface PassPrediction {
  aos: Date;
  tca: Date;
  los: Date;
  maxElevation: number;
  duration: number;
}

export interface PassDetails extends PassPrediction {
  azimuthAos: number;
  azimuthTca: number;
  azimuthLos: number;
  range: number;
}

class PassService {
  private degreesToRadians(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }

  private radiansToDegrees(radians: number): number {
    return (radians * 180) / Math.PI;
  }

  private calculateSatellitePosition(
    satrec: satellite.SatRec,
    date: Date,
  ): satellite.EciVec3<number> | null {
    const positionAndVelocity = satellite.propagate(satrec, date);

    if (!positionAndVelocity) return null;

    if (
      typeof positionAndVelocity.position === 'boolean' ||
      typeof positionAndVelocity.velocity === 'boolean'
    ) {
      return null;
    }

    return positionAndVelocity.position;
  }

  private calculateLookAngles(
    observerGd: satellite.GeodeticLocation,
    satelliteEci: satellite.EciVec3<number>,
    gmst: number,
  ): { azimuth: number; elevation: number; range: number } {
    // ECI'yi ECF'e çevir
    const satelliteEcf = satellite.eciToEcf(satelliteEci, gmst);
    const lookAngles = satellite.ecfToLookAngles(observerGd, satelliteEcf);

    return {
      azimuth: this.radiansToDegrees(lookAngles.azimuth),
      elevation: this.radiansToDegrees(lookAngles.elevation),
      range: lookAngles.rangeSat,
    };
  }

  async predictNextPass(
    tle1: string,
    tle2: string,
    groundLocation: GroundLocation,
    startTime: Date = new Date(),
    minElevation: number = 10,
    searchHours: number = 48,
  ): Promise<PassDetails | null> {
    try {
      const satrec = satellite.twoline2satrec(tle1, tle2);
      if (!satrec) {
        throw new Error('Failed to parse TLE data');
      }

      const observerGd: satellite.GeodeticLocation = {
        latitude: this.degreesToRadians(groundLocation.latitude),
        longitude: this.degreesToRadians(groundLocation.longitude),
        height: groundLocation.altitude,
      };

      const stepMinutes = 1;
      const maxSteps = (searchHours * 60) / stepMinutes;

      let currentTime = new Date(startTime);
      let wasVisible = false;
      let aosTime: Date | null = null;
      let losTime: Date | null = null;
      let maxElev = -90;
      let tcaTime: Date | null = null;
      let azAos = 0;
      let azTca = 0;
      let azLos = 0;
      let rangeAtTca = 0;

      let maxElevationSeen = -90;

      for (let step = 0; step < maxSteps; step++) {
        currentTime = new Date(startTime.getTime() + step * stepMinutes * 60 * 1000);

        const satelliteEci = this.calculateSatellitePosition(satrec, currentTime);
        if (!satelliteEci) continue;

        const gmst = satellite.gstime(currentTime);
        const lookAngles = this.calculateLookAngles(observerGd, satelliteEci, gmst);

        if (lookAngles.elevation > maxElevationSeen) {
          maxElevationSeen = lookAngles.elevation;
        }

        const isVisible = lookAngles.elevation >= minElevation;

        if (isVisible && !wasVisible) {
          aosTime = new Date(currentTime);
          azAos = lookAngles.azimuth;
          maxElev = lookAngles.elevation;
          tcaTime = new Date(currentTime);
          rangeAtTca = lookAngles.range;
          azTca = lookAngles.azimuth;
        }

        if (isVisible && lookAngles.elevation > maxElev) {
          maxElev = lookAngles.elevation;
          tcaTime = new Date(currentTime);
          rangeAtTca = lookAngles.range;
          azTca = lookAngles.azimuth;
        }

        if (!isVisible && wasVisible && aosTime) {
          losTime = new Date(currentTime);
          azLos = lookAngles.azimuth;

          const duration = (losTime.getTime() - aosTime.getTime()) / 1000;

          return {
            aos: aosTime,
            tca: tcaTime || aosTime,
            los: losTime,
            maxElevation: maxElev,
            duration,
            azimuthAos: azAos,
            azimuthTca: azTca,
            azimuthLos: azLos,
            range: rangeAtTca,
          };
        }

        wasVisible = isVisible;
      }

      return null;
    } catch (error) {
      throw error;
    }
  }

  async predictPasses(
    tle1: string,
    tle2: string,
    groundLocation: GroundLocation,
    maxPasses: number = 5,
    minElevation: number = 10,
    searchHours: number = 72,
  ): Promise<PassDetails[]> {
    const passes: PassDetails[] = [];
    let currentSearchTime = new Date();

    for (let i = 0; i < maxPasses; i++) {
      const pass = await this.predictNextPass(
        tle1,
        tle2,
        groundLocation,
        currentSearchTime,
        minElevation,
        searchHours,
      );

      if (!pass) {
        break;
      }

      passes.push(pass);
      currentSearchTime = new Date(pass.los.getTime() + 60 * 1000);
    }

    return passes;
  }

  async getCurrentPosition(
    tle1: string,
    tle2: string,
    time: Date = new Date(),
  ): Promise<{
    latitude: number;
    longitude: number;
    altitude: number;
    velocity: {
      x: number;
      y: number;
      z: number;
    };
  } | null> {
    try {
      const satrec = satellite.twoline2satrec(tle1, tle2);
      if (!satrec) return null;

      const positionAndVelocity = satellite.propagate(satrec, time);
      if (!positionAndVelocity) return null;

      if (
        typeof positionAndVelocity.position === 'boolean' ||
        typeof positionAndVelocity.velocity === 'boolean'
      ) {
        return null;
      }

      const positionEci = positionAndVelocity.position;
      const velocityEci = positionAndVelocity.velocity;

      const gmst = satellite.gstime(time);
      const positionGd = satellite.eciToGeodetic(positionEci, gmst);

      return {
        latitude: this.radiansToDegrees(positionGd.latitude),
        longitude: this.radiansToDegrees(positionGd.longitude),
        altitude: positionGd.height,
        velocity: {
          x: velocityEci.x,
          y: velocityEci.y,
          z: velocityEci.z,
        },
      };
    } catch {
      return null;
    }
  }
}

const passService = new PassService();
export default passService;
