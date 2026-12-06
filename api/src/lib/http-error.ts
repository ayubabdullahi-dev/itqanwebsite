/**
 * An error with an HTTP status and a stable code, safe to send to clients.
 * Throw it from any route; the error handler turns it into an ApiErrorBody.
 */
export class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: { path: string; message: string }[]
  ) {
    super(message);
    this.name = "HttpError";
  }

  static badRequest(message: string, details?: HttpError["details"]) {
    return new HttpError(400, "bad_request", message, details);
  }
  static unauthorized(message = "Authentication is required") {
    return new HttpError(401, "unauthorized", message);
  }
  static forbidden(message = "You do not have permission to do this") {
    return new HttpError(403, "forbidden", message);
  }
  static notFound(message = "Not found") {
    return new HttpError(404, "not_found", message);
  }
  static conflict(message: string) {
    return new HttpError(409, "conflict", message);
  }
}
