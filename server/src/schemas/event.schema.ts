import { z } from 'zod';

export const EVENT_STATUSES = ['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

const dateTimeField = (label: string) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .refine((val) => !Number.isNaN(Date.parse(val)), `${label} must be a valid date/time`)
    .transform((val) => new Date(val));

const descriptionField = z.preprocess(
  (val) => {
    if (val === undefined || val === null) {
      return null;
    }
    if (typeof val === 'string') {
      const trimmed = val.trim();
      return trimmed === '' ? null : trimmed;
    }
    return val;
  },
  z
    .string({ invalid_type_error: 'Description must be a string' })
    .max(2000, 'Description must not exceed 2000 characters')
    .nullable(),
);

const capacityField = z.preprocess(
  (val) => {
    if (val === '' || val === null || val === undefined) {
      return undefined;
    }
    if (typeof val === 'string') {
      const trimmed = val.trim();
      return trimmed === '' ? undefined : Number(trimmed);
    }
    return val;
  },
  z
    .number({
      required_error: 'Capacity is required',
      invalid_type_error: 'Capacity must be a positive integer',
    })
    .int('Capacity must be a positive integer')
    .min(1, 'Capacity must be a positive integer')
    .max(1_000_000, 'Capacity must not exceed 1,000,000'),
);

export const eventPayloadSchema = z
  .object({
    title: z
      .string({ required_error: 'Title is required' })
      .trim()
      .min(3, 'Title must be at least 3 characters')
      .max(100, 'Title must not exceed 100 characters'),
    description: descriptionField,
    startDateTime: dateTimeField('Start date/time'),
    endDateTime: dateTimeField('End date/time'),
    venue: z
      .string({ required_error: 'Venue is required' })
      .trim()
      .min(2, 'Venue must be at least 2 characters')
      .max(150, 'Venue must not exceed 150 characters'),
    capacity: capacityField,
    isCancelled: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.endDateTime.getTime() <= data.startDateTime.getTime()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDateTime'],
        message: 'End date/time must be later than start date/time',
      });
    }
  });

export const createEventSchema = eventPayloadSchema;
export const updateEventSchema = eventPayloadSchema;

export const eventListQuerySchema = z.object({
  search: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
    z.string().trim().max(100, 'Search query must not exceed 100 characters').optional(),
  ),
  status: z.preprocess(
    (v) => {
      if (typeof v !== 'string') {
        return v;
      }
      const normalized = v.trim().toUpperCase();
      if (normalized === '' || normalized === 'ALL') {
        return undefined;
      }
      return normalized;
    },
    z.enum(EVENT_STATUSES).optional(),
  ),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type EventListQuery = z.infer<typeof eventListQuerySchema>;
