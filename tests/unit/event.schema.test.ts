import { describe, expect, it } from 'vitest';
import {
  createEventSchema,
  eventListQuerySchema,
} from '../../server/src/schemas/event.schema.js';
import { deriveEventStatus } from '../../server/src/services/event.service.js';

function makeValidPayload(overrides: Record<string, unknown> = {}) {
  return {
    title: 'Software Testing Summit',
    description: 'Annual applied software testing seminar.',
    startDateTime: '2030-06-01T10:00:00.000Z',
    endDateTime: '2030-06-01T13:00:00.000Z',
    venue: 'Main Auditorium',
    capacity: 120,
    ...overrides,
  };
}

describe('Event Zod Schemas & Status Derivation (Unit & BVA)', () => {
  describe('createEventSchema', () => {
    it('parses valid event payload, trims strings, and converts blank description to null', () => {
      const parsed = createEventSchema.parse(
        makeValidPayload({
          title: '  EMS Quality Conf  ',
          description: '   ',
          venue: '  Room 301  ',
          capacity: '50',
        }),
      );

      expect(parsed.title).toBe('EMS Quality Conf');
      expect(parsed.description).toBeNull();
      expect(parsed.venue).toBe('Room 301');
      expect(parsed.capacity).toBe(50);
      expect(parsed.startDateTime).toBeInstanceOf(Date);
      expect(parsed.endDateTime).toBeInstanceOf(Date);
    });

    it('enforces title length boundaries 2 / 3 / 100 / 101 (TC-018)', () => {
      expect(createEventSchema.safeParse(makeValidPayload({ title: 'ab' })).success).toBe(false);
      expect(createEventSchema.safeParse(makeValidPayload({ title: 'abc' })).success).toBe(true);
      expect(
        createEventSchema.safeParse(makeValidPayload({ title: 'a'.repeat(100) })).success,
      ).toBe(true);
      expect(
        createEventSchema.safeParse(makeValidPayload({ title: 'a'.repeat(101) })).success,
      ).toBe(false);
      expect(createEventSchema.safeParse(makeValidPayload({ title: '   ' })).success).toBe(false);
    });

    it('enforces venue length boundaries 1 / 2 / 150 / 151', () => {
      expect(createEventSchema.safeParse(makeValidPayload({ venue: 'A' })).success).toBe(false);
      expect(createEventSchema.safeParse(makeValidPayload({ venue: 'AB' })).success).toBe(true);
      expect(
        createEventSchema.safeParse(makeValidPayload({ venue: 'v'.repeat(150) })).success,
      ).toBe(true);
      expect(
        createEventSchema.safeParse(makeValidPayload({ venue: 'v'.repeat(151) })).success,
      ).toBe(false);
    });

    it('enforces description max length 2000 / 2001', () => {
      expect(
        createEventSchema.safeParse(makeValidPayload({ description: 'd'.repeat(2000) })).success,
      ).toBe(true);
      expect(
        createEventSchema.safeParse(makeValidPayload({ description: 'd'.repeat(2001) })).success,
      ).toBe(false);
    });

    it('enforces capacity positive integer BVA -5 / 0 / 1 / 2.5 / abc (BR-005, TC-020)', () => {
      for (const bad of [-5, 0, 2.5, 'abc', '', null]) {
        expect(
          createEventSchema.safeParse(makeValidPayload({ capacity: bad })).success,
          `Expected capacity=${String(bad)} to fail`,
        ).toBe(false);
      }
      expect(createEventSchema.safeParse(makeValidPayload({ capacity: 1 })).success).toBe(true);
    });

    it('rejects endDateTime earlier than or equal to startDateTime (BR-004, AC-007.4, TC-019)', () => {
      const endBeforeStart = createEventSchema.safeParse(
        makeValidPayload({
          startDateTime: '2030-06-01T14:00:00.000Z',
          endDateTime: '2030-06-01T12:00:00.000Z',
        }),
      );
      expect(endBeforeStart.success).toBe(false);

      const endEqualStart = createEventSchema.safeParse(
        makeValidPayload({
          startDateTime: '2030-06-01T12:00:00.000Z',
          endDateTime: '2030-06-01T12:00:00.000Z',
        }),
      );
      expect(endEqualStart.success).toBe(false);
    });
  });

  describe('eventListQuerySchema', () => {
    it('applies pagination defaults and normalizes ALL status filter', () => {
      const defaults = eventListQuerySchema.parse({});
      expect(defaults).toEqual({ page: 1, pageSize: 20 });

      const allStatus = eventListQuerySchema.parse({ search: '  QA  ', status: 'all' });
      expect(allStatus.search).toBe('QA');
      expect(allStatus.status).toBeUndefined();

      const upperStatus = eventListQuerySchema.parse({ status: 'upcoming', page: '2', pageSize: '10' });
      expect(upperStatus.status).toBe('UPCOMING');
      expect(upperStatus.page).toBe(2);
      expect(upperStatus.pageSize).toBe(10);
    });
  });

  describe('deriveEventStatus', () => {
    const start = new Date('2030-06-01T10:00:00.000Z');
    const end = new Date('2030-06-01T12:00:00.000Z');

    it('derives UPCOMING, ONGOING, COMPLETED, and CANCELLED deterministically', () => {
      expect(
        deriveEventStatus(
          { startDateTime: start, endDateTime: end, isCancelled: false },
          new Date('2030-06-01T09:59:59.000Z'),
        ),
      ).toBe('UPCOMING');

      expect(
        deriveEventStatus(
          { startDateTime: start, endDateTime: end, isCancelled: false },
          new Date('2030-06-01T10:00:00.000Z'),
        ),
      ).toBe('ONGOING');

      expect(
        deriveEventStatus(
          { startDateTime: start, endDateTime: end, isCancelled: false },
          new Date('2030-06-01T12:00:00.000Z'),
        ),
      ).toBe('ONGOING');

      expect(
        deriveEventStatus(
          { startDateTime: start, endDateTime: end, isCancelled: false },
          new Date('2030-06-01T12:00:01.000Z'),
        ),
      ).toBe('COMPLETED');

      expect(
        deriveEventStatus(
          { startDateTime: start, endDateTime: end, isCancelled: true },
          new Date('2030-06-01T09:00:00.000Z'),
        ),
      ).toBe('CANCELLED');
    });
  });
});
