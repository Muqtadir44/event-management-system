export type Role = 'USER' | 'ADMIN';

export type EventStatus = 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';

export interface UserDto {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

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

export interface EventPayload {
  title: string;
  description: string | null;
  startDateTime: string;
  endDateTime: string;
  venue: string;
  capacity: number;
  isCancelled?: boolean;
}

export interface PaginationDto {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface EventListResponse {
  events: EventDto[];
  pagination: PaginationDto;
}

export interface DashboardSummaryResponse {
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

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    fieldErrors?: Record<string, string[] | undefined>;
  };
}
