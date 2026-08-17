/**
 * Shared Type Definitions for PatternAI
 */

export type ApiResponse<T> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string; code?: string; details?: unknown };

export type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export type MeasurementUnit = "cm" | "inch";

export type FabricType = "woven" | "stretch";

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
