import { Prisma, type Event } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import type {
  CreateEventInput,
  EventListQuery,
  EventStatus,
  UpdateEventInput,
} from '../schemas/event.schema.js';
import { AppError } from '../utils/AppError.js';

export interface EventDto {
  id: string;
  title: string;
  description: string | null;
  startDateTime: string;
  endDateTime: string;
  venue: string;
  capacity: number;
  isCancelled: boolean;
  status: EventStatus;
  createdById: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EventListResult {
  events: EventDto[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface DashboardSummaryDto {
  counts: {
    total: number;
    upcoming: number;
    past: number;
    ongoing: number;
    cancelled: number;
  };
  upcomingEvents: EventDto[];
  recentEvents: EventDto[];
}

export function deriveEventStatus(
  event: Pick<Event, 'startDateTime' | 'endDateTime' | 'isCancelled'>,
  now: Date = new Date(),
): EventStatus {
  if (event.isCancelled) {
    return 'CANCELLED';
  }

  const nowMs = now.getTime();
  if (nowMs < event.startDateTime.getTime()) {
    return 'UPCOMING';
  }
  if (nowMs <= event.endDateTime.getTime()) {
    return 'ONGOING';
  }
  return 'COMPLETED';
}

export function toEventDto(event: Event, now: Date = new Date()): EventDto {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    startDateTime: event.startDateTime.toISOString(),
    endDateTime: event.endDateTime.toISOString(),
    venue: event.venue,
    capacity: event.capacity,
    isCancelled: event.isCancelled,
    status: deriveEventStatus(event, now),
    createdById: event.createdById,
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
  };
}

function buildStatusWhere(status: EventStatus | undefined, now: Date): Prisma.EventWhereInput {
  switch (status) {
    case 'CANCELLED':
      return { isCancelled: true };
    case 'UPCOMING':
      return { isCancelled: false, startDateTime: { gt: now } };
    case 'ONGOING':
      return { isCancelled: false, startDateTime: { lte: now }, endDateTime: { gte: now } };
    case 'COMPLETED':
      return { isCancelled: false, endDateTime: { lt: now } };
    default:
      return {};
  }
}

export async function listEvents(
  query: EventListQuery,
  now: Date = new Date(),
): Promise<EventListResult> {
  const where: Prisma.EventWhereInput = {
    ...buildStatusWhere(query.status, now),
    ...(query.search
      ? {
          title: {
            contains: query.search,
            mode: 'insensitive',
          },
        }
      : {}),
  };

  const skip = (query.page - 1) * query.pageSize;

  const [total, rows] = await Promise.all([
    prisma.event.count({ where }),
    prisma.event.findMany({
      where,
      orderBy: [{ startDateTime: 'asc' }, { createdAt: 'desc' }],
      skip,
      take: query.pageSize,
    }),
  ]);

  return {
    events: rows.map((row) => toEventDto(row, now)),
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
    },
  };
}

export async function getEventById(id: string, now: Date = new Date()): Promise<EventDto> {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) {
    throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
  }
  return toEventDto(event, now);
}

export async function createEvent(
  input: CreateEventInput,
  createdById: string,
  now: Date = new Date(),
): Promise<EventDto> {
  const created = await prisma.event.create({
    data: {
      title: input.title,
      description: input.description,
      startDateTime: input.startDateTime,
      endDateTime: input.endDateTime,
      venue: input.venue,
      capacity: input.capacity,
      isCancelled: input.isCancelled ?? false,
      createdById,
    },
  });

  return toEventDto(created, now);
}

export async function updateEvent(
  id: string,
  input: UpdateEventInput,
  now: Date = new Date(),
): Promise<EventDto> {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
  }

  const updated = await prisma.event.update({
    where: { id },
    data: {
      title: input.title,
      description: input.description,
      startDateTime: input.startDateTime,
      endDateTime: input.endDateTime,
      venue: input.venue,
      capacity: input.capacity,
      isCancelled: input.isCancelled ?? existing.isCancelled,
    },
  });

  return toEventDto(updated, now);
}

export async function deleteEvent(id: string): Promise<{ id: string }> {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
  }

  try {
    await prisma.event.delete({ where: { id } });
    return { id };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
    }
    throw error;
  }
}

export async function getDashboardSummary(now: Date = new Date()): Promise<DashboardSummaryDto> {
  const [total, upcoming, past, ongoing, cancelled, upcomingRows, recentRows] = await Promise.all([
    prisma.event.count(),
    prisma.event.count({ where: { isCancelled: false, startDateTime: { gt: now } } }),
    prisma.event.count({ where: { isCancelled: false, endDateTime: { lt: now } } }),
    prisma.event.count({
      where: { isCancelled: false, startDateTime: { lte: now }, endDateTime: { gte: now } },
    }),
    prisma.event.count({ where: { isCancelled: true } }),
    prisma.event.findMany({
      where: { isCancelled: false, endDateTime: { gte: now } },
      orderBy: { startDateTime: 'asc' },
      take: 5,
    }),
    prisma.event.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ]);

  return {
    counts: {
      total,
      upcoming,
      past,
      ongoing,
      cancelled,
    },
    upcomingEvents: upcomingRows.map((row) => toEventDto(row, now)),
    recentEvents: recentRows.map((row) => toEventDto(row, now)),
  };
}
