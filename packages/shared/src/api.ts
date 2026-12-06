/** Shape of every error response from the ITQAAN API. */
export type ApiErrorBody = {
  error: {
    /** Stable, machine-readable code, e.g. "validation_error". */
    code: string;
    /** Human-readable message, safe to show. */
    message: string;
    /** Field-level problems for validation errors. */
    details?: { path: string; message: string }[];
  };
};

export type DatabaseStatus = "up" | "down" | "not_configured";

/** GET /api/health */
export type HealthResponse = {
  status: "ok" | "degraded";
  service: "itqaan-api";
  version: string;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
  database: DatabaseStatus;
};
