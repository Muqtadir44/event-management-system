import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiClientError, eventsApi } from '../api/client';
import { fromDateTimeLocalValue, toDateTimeLocalValue } from '../utils/date';

interface EventFormErrors {
  title?: string;
  description?: string;
  startDateTime?: string;
  endDateTime?: string;
  venue?: string;
  capacity?: string;
}

export function EventFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDateTime, setStartDateTime] = useState('');
  const [endDateTime, setEndDateTime] = useState('');
  const [venue, setVenue] = useState('');
  const [capacity, setCapacity] = useState('');
  const [isCancelled, setIsCancelled] = useState(false);

  const [loading, setLoading] = useState(isEditMode);
  const [notFound, setNotFound] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<EventFormErrors>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) {
      return;
    }

    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setServerError('');

    eventsApi
      .getById(id)
      .then(({ event }) => {
        if (cancelled) {
          return;
        }
        setTitle(event.title);
        setDescription(event.description ?? '');
        setStartDateTime(toDateTimeLocalValue(event.startDateTime));
        setEndDateTime(toDateTimeLocalValue(event.endDateTime));
        setVenue(event.venue);
        setCapacity(String(event.capacity));
        setIsCancelled(event.isCancelled);
      })
      .catch((err) => {
        if (cancelled) {
          return;
        }
        if (err instanceof ApiClientError && err.status === 404) {
          setNotFound(true);
        } else {
          setServerError(err instanceof ApiClientError ? err.message : 'Failed to load event.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const validateForm = (): EventFormErrors => {
    const errors: EventFormErrors = {};
    const trimmedTitle = title.trim();
    const trimmedVenue = venue.trim();
    const trimmedDesc = description.trim();

    if (!trimmedTitle) {
      errors.title = 'Title is required';
    } else if (trimmedTitle.length < 3) {
      errors.title = 'Title must be at least 3 characters';
    } else if (trimmedTitle.length > 100) {
      errors.title = 'Title must not exceed 100 characters';
    }

    if (trimmedDesc.length > 2000) {
      errors.description = 'Description must not exceed 2000 characters';
    }

    if (!startDateTime) {
      errors.startDateTime = 'Start date/time is required';
    }

    if (!endDateTime) {
      errors.endDateTime = 'End date/time is required';
    }

    if (startDateTime && endDateTime) {
      const startMs = new Date(startDateTime).getTime();
      const endMs = new Date(endDateTime).getTime();
      if (Number.isNaN(startMs)) {
        errors.startDateTime = 'Start date/time must be valid';
      }
      if (Number.isNaN(endMs)) {
        errors.endDateTime = 'End date/time must be valid';
      }
      if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs <= startMs) {
        errors.endDateTime = 'End date/time must be later than start date/time';
      }
    }

    if (!trimmedVenue) {
      errors.venue = 'Venue is required';
    } else if (trimmedVenue.length < 2) {
      errors.venue = 'Venue must be at least 2 characters';
    } else if (trimmedVenue.length > 150) {
      errors.venue = 'Venue must not exceed 150 characters';
    }

    const parsedCapacity = Number(capacity);
    if (capacity.trim() === '') {
      errors.capacity = 'Capacity is required';
    } else if (!Number.isInteger(parsedCapacity) || parsedCapacity < 1) {
      errors.capacity = 'Capacity must be a positive integer';
    }

    return errors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');

    const errors = validateForm();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim() ? description.trim() : null,
      startDateTime: fromDateTimeLocalValue(startDateTime),
      endDateTime: fromDateTimeLocalValue(endDateTime),
      venue: venue.trim(),
      capacity: Number(capacity),
      isCancelled: isEditMode ? isCancelled : false,
    };

    setSubmitting(true);
    try {
      if (isEditMode && id) {
        const { event } = await eventsApi.update(id, payload);
        navigate(`/events/${event.id}`, {
          replace: true,
          state: { successMessage: `Event "${event.title}" was updated.` },
        });
      } else {
        const { event } = await eventsApi.create(payload);
        navigate('/events', {
          replace: true,
          state: { successMessage: `Event "${event.title}" was created.` },
        });
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.fieldErrors) {
          setFieldErrors({
            title: err.fieldErrors.title?.[0],
            description: err.fieldErrors.description?.[0],
            startDateTime: err.fieldErrors.startDateTime?.[0],
            endDateTime: err.fieldErrors.endDateTime?.[0],
            venue: err.fieldErrors.venue?.[0],
            capacity: err.fieldErrors.capacity?.[0],
          });
        }
        setServerError(err.message);
      } else {
        setServerError('Failed to save event. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div
        data-testid="loading-state"
        role="status"
        className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-600"
      >
        Loading event form...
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
          The event you are trying to edit could not be found.
        </p>
        <Link
          to="/events"
          className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Events</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <Link
          to={isEditMode && id ? `/events/${id}` : '/events'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 focus:outline-none focus:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{isEditMode ? 'Back to Event' : 'Back to Events'}</span>
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">
          {isEditMode ? 'Edit Event' : 'Create Event'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isEditMode
            ? 'Update event details and schedule.'
            : 'Fill in the details below to schedule a new event.'}
        </p>
      </div>

      {serverError ? (
        <div
          data-testid="error-banner"
          role="alert"
          className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {serverError}
        </div>
      ) : null}

      <form
        noValidate
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-5 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div>
          <label htmlFor="event-title" className="block text-sm font-medium text-slate-700">
            Title
          </label>
          <input
            id="event-title"
            name="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-invalid={Boolean(fieldErrors.title)}
            className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="e.g., Applied Software Testing Symposium"
          />
          {fieldErrors.title ? (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {fieldErrors.title}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="event-description" className="block text-sm font-medium text-slate-700">
            Description
          </label>
          <textarea
            id="event-description"
            name="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            aria-invalid={Boolean(fieldErrors.description)}
            className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Optional event overview and agenda"
          />
          {fieldErrors.description ? (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {fieldErrors.description}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="event-start" className="block text-sm font-medium text-slate-700">
              Start Date &amp; Time
            </label>
            <input
              id="event-start"
              name="startDateTime"
              type="datetime-local"
              value={startDateTime}
              onChange={(e) => setStartDateTime(e.target.value)}
              aria-invalid={Boolean(fieldErrors.startDateTime)}
              className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {fieldErrors.startDateTime ? (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {fieldErrors.startDateTime}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="event-end" className="block text-sm font-medium text-slate-700">
              End Date &amp; Time
            </label>
            <input
              id="event-end"
              name="endDateTime"
              type="datetime-local"
              value={endDateTime}
              onChange={(e) => setEndDateTime(e.target.value)}
              aria-invalid={Boolean(fieldErrors.endDateTime)}
              className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {fieldErrors.endDateTime ? (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {fieldErrors.endDateTime}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="event-venue" className="block text-sm font-medium text-slate-700">
              Venue
            </label>
            <input
              id="event-venue"
              name="venue"
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              aria-invalid={Boolean(fieldErrors.venue)}
              className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., Main Auditorium"
            />
            {fieldErrors.venue ? (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {fieldErrors.venue}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="event-capacity" className="block text-sm font-medium text-slate-700">
              Capacity
            </label>
            <input
              id="event-capacity"
              name="capacity"
              type="number"
              min={1}
              step={1}
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              aria-invalid={Boolean(fieldErrors.capacity)}
              className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., 100"
            />
            {fieldErrors.capacity ? (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {fieldErrors.capacity}
              </p>
            ) : null}
          </div>
        </div>

        {isEditMode ? (
          <div className="flex items-center gap-2 pt-1">
            <input
              id="event-cancelled"
              name="isCancelled"
              type="checkbox"
              checked={isCancelled}
              onChange={(e) => setIsCancelled(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="event-cancelled" className="text-sm font-medium text-slate-700">
              Mark event as cancelled
            </label>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-4">
          <Link
            to={isEditMode && id ? `/events/${id}` : '/events'}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
          >
            {submitting
              ? isEditMode
                ? 'Saving...'
                : 'Creating...'
              : isEditMode
                ? 'Save Changes'
                : 'Create Event'}
          </button>
        </div>
      </form>
    </div>
  );
}
