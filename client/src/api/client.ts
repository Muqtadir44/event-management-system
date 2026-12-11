import type {
  ApiErrorBody,
  DashboardSummaryResponse,
  EventDto,
  EventListResponse,
  EventPayload,
  UserDto,
} from '../types/api';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly fieldErrors?: Record<string, string[] | undefined>;

  constructor(
    status: number,
    code: string,
    message: string,
    fieldErrors?: Record<string, string[] | undefined>,
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const rawText = await res.text();
  let parsed: unknown;
  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = undefined;
    }
  }

  if (!res.ok) {
    const errorBody = parsed as Partial<ApiErrorBody> | undefined;
    const code = errorBody?.error?.code || 'REQUEST_FAILED';
    const message = errorBody?.error?.message || `Request failed (${res.status})`;
    const fieldErrors = errorBody?.error?.fieldErrors;
    throw new ApiClientError(res.status, code, message, fieldErrors);
  }

  return parsed as T;
}

export const authApi = {
  register(body: { name: string; email: string; password: string }) {
    return request<{ user: UserDto }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  login(body: { email: string; password: string }) {
    return request<{ user: UserDto }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  logout() {
    return request<{ message: string }>('/api/auth/logout', {
      method: 'POST',
    });
  },
  me() {
    return request<{ user: UserDto }>('/api/auth/me');
  },
};

export const eventsApi = {
  list(params?: { search?: string; status?: string; page?: number; pageSize?: number }) {
    const searchParams = new URLSearchParams();
    if (params?.search?.trim()) {
      searchParams.set('search', params.search.trim());
    }
    if (params?.status && params.status !== 'ALL') {
      searchParams.set('status', params.status);
    }
    if (params?.page) {
      searchParams.set('page', String(params.page));
    }
    if (params?.pageSize) {
      searchParams.set('pageSize', String(params.pageSize));
    }
    const qs = searchParams.toString();
    return request<EventListResponse>(`/api/events${qs ? `?${qs}` : ''}`);
  },
  getById(id: string) {
    return request<{ event: EventDto }>(`/api/events/${encodeURIComponent(id)}`);
  },
  create(body: EventPayload) {
    return request<{ event: EventDto }>('/api/events', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  update(id: string, body: EventPayload) {
    return request<{ event: EventDto }>(`/api/events/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },
  remove(id: string) {
    return request<{ message: string; id: string }>(`/api/events/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};

export const dashboardApi = {
  getSummary() {
    return request<DashboardSummaryResponse>('/api/dashboard/summary');
  },
};
