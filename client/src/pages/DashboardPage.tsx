import { useCallback, useEffect, useState } from 'react';
import { Calendar, CalendarCheck, CalendarClock, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ApiClientError, dashboardApi } from '../api/client';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import type { DashboardSummaryResponse } from '../types/api';
import { formatEventDateTime } from '../utils/date';

export function DashboardPage() {
  const { isAdmin } = useAuth();
  const [summary, setSummary] = useState<DashboardSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardApi.getSummary();
      setSummary(data);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load dashboard summary. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  if (loading) {
    return (
      <div
        data-testid="loading-state"
        role="status"
        className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-600"
      >
        Loading dashboard summary...
      </div>
    );
  }

  if (error) {
    return (
      <div
        data-testid="error-banner"
        role="alert"
        className="rounded-lg border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800 flex items-center justify-between gap-4"
      >
        <span>{error}</span>
        <button
          type="button"
          onClick={() => void loadSummary()}
          className="rounded-md border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-500"
        >
          Retry
        </button>
      </div>
    );
  }

  const counts = summary?.counts ?? {
    total: 0,
    upcoming: 0,
    past: 0,
    ongoing: 0,
    cancelled: 0,
  };
  const highlightedEvents =
    summary && summary.upcomingEvents.length > 0
      ? summary.upcomingEvents
      : summary?.recentEvents ?? [];
  const sectionTitle =
    summary && summary.upcomingEvents.length > 0 ? 'Upcoming Events' : 'Recent Events';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Overview of event counts and scheduled activity.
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

      <section aria-label="Event statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Events"
          value={counts.total}
          subtitle={`${counts.ongoing} ongoing · ${counts.cancelled} cancelled`}
          icon={<Calendar className="h-5 w-5" />}
          testId="stat-total"
        />
        <StatCard
          label="Upcoming Events"
          value={counts.upcoming}
          subtitle="Scheduled to start"
          icon={<CalendarClock className="h-5 w-5" />}
          testId="stat-upcoming"
        />
        <StatCard
          label="Past Events"
          value={counts.past}
          subtitle="Completed events"
          icon={<CalendarCheck className="h-5 w-5" />}
          testId="stat-past"
        />
      </section>

      <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">{sectionTitle}</h2>
          <Link
            to="/events"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 focus:outline-none focus:underline"
          >
            View all events
          </Link>
        </div>

        {counts.total === 0 ? (
          <div data-testid="empty-state" className="px-5 py-10 text-center">
            <p className="text-sm font-medium text-slate-900">No events scheduled yet</p>
            <p className="mt-1 text-sm text-slate-600">
              Events created by an administrator will appear here.
            </p>
            {isAdmin ? (
              <Link
                to="/events/new"
                className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create Event</span>
              </Link>
            ) : null}
          </div>
        ) : (
          <ul className="divide-y divide-slate-200" data-testid="dashboard-event-list">
            {highlightedEvents.map((evt) => (
              <li
                key={evt.id}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <Link
                    to={`/events/${evt.id}`}
                    className="text-sm font-medium text-slate-900 hover:text-indigo-600 focus:outline-none focus:underline"
                  >
                    {evt.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {formatEventDateTime(evt.startDateTime)} · {evt.venue}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={evt.status} />
                  <Link
                    to={`/events/${evt.id}`}
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-700 focus:outline-none focus:underline"
                  >
                    View
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
