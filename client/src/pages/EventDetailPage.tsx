import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ApiClientError, eventsApi } from '../api/client';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import type { EventDto } from '../types/api';
import { formatEventDateTime } from '../utils/date';

interface DetailFlashState {
  successMessage?: string;
}

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const flashState = location.state as DetailFlashState | null;

  const [flashSuccess, setFlashSuccess] = useState(flashState?.successMessage ?? '');
  const [event, setEvent] = useState<EventDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (flashState?.successMessage) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [flashState, location.pathname, navigate]);

  const loadEvent = useCallback(async () => {
    if (!id) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    setNotFound(false);

    try {
      const data = await eventsApi.getById(id);
      setEvent(data.event);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(err instanceof ApiClientError ? err.message : 'Failed to load event details.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadEvent();
  }, [loadEvent]);

  const handleConfirmDelete = async () => {
    if (!event) {
      return;
    }
    setDeleting(true);
    try {
      await eventsApi.remove(event.id);
      navigate('/events', {
        replace: true,
        state: { successMessage: `Event "${event.title}" was deleted.` },
      });
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to delete event.');
      setConfirmOpen(false);
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div
        data-testid="loading-state"
        role="status"
        className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-600"
      >
        Loading event details...
      </div>
    );
  }

  if (notFound) {
    return (
      <div
        data-testid="not-found-state"
        className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center shadow-sm"
      >
        <h1 className="text-xl font-semibold text-slate-900">Event not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The requested event could not be found or may have been deleted.
        </p>
        <Link
          to="/events"
          className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Events</span>
        </Link>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div
        data-testid="error-banner"
        role="alert"
        className="rounded-lg border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800 flex items-center justify-between gap-4"
      >
        <span>{error || 'Unable to load event.'}</span>
        <button
          type="button"
          onClick={() => void loadEvent()}
          className="rounded-md border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 focus:outline-none focus:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Events</span>
        </Link>

        {isAdmin ? (
          <div className="flex items-center gap-2">
            <Link
              to={`/events/${event.id}/edit`}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>Edit Event</span>
            </Link>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Delete Event</span>
            </button>
          </div>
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

      <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900" data-testid="event-detail-title">
              {event.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600" data-testid="event-detail-venue">
              {event.venue}
            </p>
          </div>
          <StatusBadge status={event.status} />
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Description
          </h2>
          <p className="mt-2 whitespace-pre-line text-sm text-slate-700" data-testid="event-detail-description">
            {event.description || 'No description provided.'}
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Start Date &amp; Time
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-900" data-testid="event-detail-start">
              {formatEventDateTime(event.startDateTime)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              End Date &amp; Time
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-900" data-testid="event-detail-end">
              {formatEventDateTime(event.endDateTime)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Capacity
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-900" data-testid="event-detail-capacity">
              {event.capacity}
            </dd>
          </div>
        </dl>
      </article>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete event"
        description={`Are you sure you want to delete "${event.title}"? This action cannot be undone.`}
        isSubmitting={deleting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
