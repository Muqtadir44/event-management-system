import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ApiClientError, eventsApi } from '../api/client';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import type { EventDto, PaginationDto } from '../types/api';
import { formatEventDateTime } from '../utils/date';

interface LocationFlashState {
  successMessage?: string;
  errorMessage?: string;
}

export function EventsListPage() {
  const { isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const flashState = location.state as LocationFlashState | null;

  const [flashSuccess, setFlashSuccess] = useState(flashState?.successMessage ?? '');
  const [flashError, setFlashError] = useState(flashState?.errorMessage ?? '');

  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [events, setEvents] = useState<EventDto[]>([]);
  const [pagination, setPagination] = useState<PaginationDto>({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<EventDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (flashState?.successMessage || flashState?.errorMessage) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [flashState, location.pathname, navigate]);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await eventsApi.list({
        search: appliedSearch,
        status: statusFilter,
        page,
        pageSize: 20,
      });
      setEvents(data.events);
      setPagination(data.pagination);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load events. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, [appliedSearch, statusFilter, page]);

  useEffect(() => {
    void fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchInput.trim() !== appliedSearch) {
        setPage(1);
        setAppliedSearch(searchInput.trim());
      }
    }, 200);
    return () => window.clearTimeout(timer);
  }, [searchInput, appliedSearch]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setAppliedSearch('');
    setStatusFilter('ALL');
    setPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }
    setDeleting(true);
    setFlashError('');
    try {
      await eventsApi.remove(deleteTarget.id);
      const deletedTitle = deleteTarget.title;
      setDeleteTarget(null);
      setFlashSuccess(`Event "${deletedTitle}" was deleted.`);
      await fetchEvents();
    } catch (err) {
      setFlashError(
        err instanceof ApiClientError ? err.message : 'Unable to delete event.',
      );
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters = appliedSearch.length > 0 || statusFilter !== 'ALL';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Events</h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse, search, and review scheduled events.
          </p>
        </div>
        {isAdmin ? (
          <Link
            to="/events/new"
            className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Event</span>
          </Link>
        ) : null}
      </div>

      {flashSuccess ? (
        <div
          data-testid="success-banner"
          role="status"
          className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {flashSuccess}
        </div>
      ) : null}

      {flashError ? (
        <div
          data-testid="error-banner"
          role="alert"
          className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {flashError}
        </div>
      ) : null}

      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <label htmlFor="event-search" className="sr-only">
            Search events
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="event-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search events by title..."
            className="block w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="sm:w-48">
          <label htmlFor="event-status-filter" className="sr-only">
            Filter by status
          </label>
          <select
            id="event-status-filter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All statuses</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="ONGOING">Ongoing</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            Search
          </button>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </button>
          ) : null}
        </div>
      </form>

      {loading ? (
        <div
          data-testid="loading-state"
          role="status"
          className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-600"
        >
          Loading events...
        </div>
      ) : error ? (
        <div
          data-testid="error-banner"
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800 flex items-center justify-between gap-4"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void fetchEvents()}
            className="rounded-md border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            Retry
          </button>
        </div>
      ) : events.length === 0 ? (
        <div
          data-testid="empty-state"
          className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center shadow-sm"
        >
          <p className="text-sm font-medium text-slate-900">
            {hasActiveFilters ? 'No events match your search' : 'No events found'}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {hasActiveFilters
              ? 'Try clearing your search term or status filter.'
              : 'There are currently no scheduled events in the system.'}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              Clear filters
            </button>
          ) : isAdmin ? (
            <Link
              to="/events/new"
              className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create Event</span>
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Title
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Start Date &amp; Time
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Venue
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Capacity
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {events.map((evt) => (
                  <tr key={evt.id} data-testid="event-row" className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      <Link
                        to={`/events/${evt.id}`}
                        className="hover:text-indigo-600 focus:outline-none focus:underline"
                      >
                        {evt.title}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {formatEventDateTime(evt.startDateTime)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{evt.venue}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {evt.capacity}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <StatusBadge status={evt.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-3">
                        <Link
                          to={`/events/${evt.id}`}
                          className="font-medium text-indigo-600 hover:text-indigo-700 focus:outline-none focus:underline"
                        >
                          View
                        </Link>
                        {isAdmin ? (
                          <>
                            <Link
                              to={`/events/${evt.id}/edit`}
                              className="font-medium text-slate-700 hover:text-slate-900 focus:outline-none focus:underline"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(evt)}
                              className="font-medium text-rose-600 hover:text-rose-700 focus:outline-none focus:underline"
                            >
                              Delete
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-600">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete event"
        description={`Are you sure you want to delete "${deleteTarget?.title ?? ''}"? This action cannot be undone.`}
        isSubmitting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
