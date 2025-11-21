import { z } from 'zod';

export const TLESchema = z.object({
  line1: z.string().length(69, 'TLE line 1 must be exactly 69 characters'),
  line2: z.string().length(69, 'TLE line 2 must be exactly 69 characters'),
  epoch: z.string(),
});

export const CreateSatelliteSchema = z.object({
  noradId: z
    .string()
    .regex(/^\d{5}$/, 'NORAD ID must be a 5-digit number')
    .min(1, 'NORAD ID is required'),
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  tle: TLESchema.optional(),
});

export const UpdateSatelliteSchema = z.object({
  name: z.string().min(1).max(100),
});

export const UpdateTLESchema = z.object({
  tle: TLESchema,
});

export const RegisterSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['user', 'admin']).optional(),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const NextPassSchema = z.object({
  noradId: z.string().regex(/^\d{5}$/, 'Invalid NORAD ID'),
  tle: TLESchema.optional(),
  groundLocation: z.object({
    latitude: z.number().min(-90).max(90, 'Latitude must be between -90 and 90'),
    longitude: z.number().min(-180).max(180, 'Longitude must be between -180 and 180'),
    altitude: z
      .number()
      .min(0)
      .max(10000, 'Altitude must be between 0 and 10000 meters')
      .optional()
      .default(0),
  }),
  startTime: z.string().datetime().optional(),
  minElevation: z
    .number()
    .min(0)
    .max(90, 'Minimum elevation must be between 0 and 90 degrees')
    .optional()
    .default(10),
  searchHours: z.number().min(1).max(168).optional().default(48), // Max 1 week
});

export const PositionSchema = z.object({
  noradId: z.string().regex(/^\d{5}$/, 'Invalid NORAD ID'),
  tle: TLESchema.optional(),
  time: z.string().datetime().optional(),
});

export const PredictPassSchema = z.object({
  noradId: z.string().regex(/^\d{5}$/, 'Invalid NORAD ID'),
  tle: TLESchema.optional(),
  groundLocation: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    altitude: z.number().min(0).max(10000).optional().default(0),
  }),
  startTime: z.string().datetime().optional(),
  minElevation: z.number().min(0).max(90).optional().default(10),
  maxPasses: z.number().min(1).max(50).optional().default(10),
  searchHours: z.number().min(1).max(168).optional().default(72),
});

export type CreateSatelliteInput = z.infer<typeof CreateSatelliteSchema>;
export type UpdateSatelliteInput = z.infer<typeof UpdateSatelliteSchema>;
export type UpdateTLEInput = z.infer<typeof UpdateTLESchema>;
export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type NextPassInput = z.infer<typeof NextPassSchema>;
export type PositionInput = z.infer<typeof PositionSchema>;
export type PredictPassInput = z.infer<typeof PredictPassSchema>;
