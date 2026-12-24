export type RunErrorCode =
  | 'INVALID_KEY'
  | 'LISTENER_NOT_READY'
  | 'RECEIVER_UNREACHABLE'
  | 'EVENT_NOT_SUBSCRIBED'
  | 'EVENT_NOT_FORWARDED'
  | 'EVENT_NOT_CREATED'
  | 'SETUP_MISMATCH'
  | 'STRIPE_ERROR'
  | 'INTERRUPTED';

/** A problem in the test setup: the run ends as "error", never as "failed". */
export class RunError extends Error {
  readonly code: RunErrorCode;
  constructor(code: RunErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

/** An error the API answers with its own status and code. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: object[] | undefined;
  constructor(status: number, code: string, message: string, details?: object[]) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const notFound = (what: string) => new ApiError(404, 'NOT_FOUND', `${what} not found`);
export const invalid = (message: string, details?: object[]) => new ApiError(422, 'VALIDATION_ERROR', message, details);
export const conflict = (message: string) => new ApiError(409, 'CONFLICT', message);
