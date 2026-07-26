/**
 * Every response from the Django backend is wrapped in this envelope
 * (see apps/core/exceptions.py::custom_exception_handler and the manual
 * `{"success": True, "data": ...}` responses in apps/accounts/views.py).
 */
export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiFailure {
  success: false;
  error: {
    detail: string | Record<string, unknown>;
    status_code: number;
  };
}

export type ApiEnvelope<T> = ApiSuccess<T> | ApiFailure;

/** Shape of DRF's default paginated list responses (StandardResultsSetPagination). */
export interface PaginatedResult<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
