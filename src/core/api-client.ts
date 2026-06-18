import { config } from "../config/index.js";

// ─── Query parameter types ────────────────────────────────────────────────────

export interface PageParams {
  number?: number;
  size?: number;
}

/** filter[field][operator]=value  — Booqable bracket-style filter format */
export type FilterParams = Record<string, Record<string, string | number | boolean>>;

/** fields[resource]=field1,field2 */
export type FieldsParams = Record<string, string[]>;

/** stats[field][]=aggregation */
export type StatsParams = Record<string, string[]>;

export interface QueryParams {
  page?: PageParams;
  filter?: FilterParams;
  /** Full-text search — maps to filter[q]=term (flat, no operator bracket) */
  q?: string;
  sort?: string;
  // Dot-notation supported: ["customer", "lines.item"]
  include?: string[];
  fields?: FieldsParams;
  extra_fields?: FieldsParams;
  stats?: StatsParams;
}

// ─── Response types ───────────────────────────────────────────────────────────

export interface JsonApiResource {
  id: string;
  type: string;
  attributes: Record<string, unknown>;
  relationships?: Record<string, unknown>;
}

export interface JsonApiResponse<T extends JsonApiResource = JsonApiResource> {
  data: T | T[];
  // Sideloaded related resources when ?include= is used
  included?: JsonApiResource[];
  meta?: {
    total_count?: number;
    stats?: Record<string, unknown>;
  };
}

export interface JsonApiError {
  status: string;
  code?: string;
  title?: string;
  detail?: string;
  source?: { pointer?: string; parameter?: string };
}

export class BooqableApiError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly errors: JsonApiError[],
    public readonly rawBody: string,
  ) {
    const summary = errors.map((e) => e.detail ?? e.title ?? e.code).join("; ");
    super(`Booqable API ${statusCode}: ${summary || rawBody}`);
    this.name = "BooqableApiError";
  }
}

// ─── Query string builder ─────────────────────────────────────────────────────

function buildQueryString(params: QueryParams): string {
  const parts: string[] = [];

  if (params.page) {
    if (params.page.number !== undefined)
      parts.push(`page[number]=${params.page.number}`);
    if (params.page.size !== undefined)
      parts.push(`page[size]=${params.page.size}`);
  }

  if (params.q !== undefined) {
    parts.push(`filter[q]=${encodeURIComponent(params.q)}`);
  }

  if (params.filter) {
    for (const [field, ops] of Object.entries(params.filter)) {
      for (const [op, value] of Object.entries(ops)) {
        parts.push(`filter[${field}][${op}]=${encodeURIComponent(String(value))}`);
      }
    }
  }

  if (params.sort) {
    parts.push(`sort=${encodeURIComponent(params.sort)}`);
  }

  if (params.include?.length) {
    // Booqable accepts comma-separated includes; encodeURIComponent encodes the
    // comma as %2C which the API also accepts (verified against live API).
    parts.push(`include=${encodeURIComponent(params.include.join(","))}`);
  }

  if (params.fields) {
    for (const [resource, fieldList] of Object.entries(params.fields)) {
      parts.push(`fields[${resource}]=${encodeURIComponent(fieldList.join(","))}`);
    }
  }

  if (params.extra_fields) {
    for (const [resource, fieldList] of Object.entries(params.extra_fields)) {
      parts.push(`extra_fields[${resource}]=${encodeURIComponent(fieldList.join(","))}`);
    }
  }

  if (params.stats) {
    for (const [field, aggs] of Object.entries(params.stats)) {
      for (const agg of aggs) {
        parts.push(`stats[${field}][]=${encodeURIComponent(agg)}`);
      }
    }
  }

  return parts.length ? `?${parts.join("&")}` : "";
}

// ─── API Client ───────────────────────────────────────────────────────────────

class ApiClient {
  private static instance: ApiClient;
  private readonly baseUrl: string;
  private readonly headers: Record<string, string>;

  private constructor() {
    this.baseUrl = config.baseUrl;
    this.headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.BOOQABLE_API_KEY}`,
    };
  }

  // Singleton — one client per process, headers built once at startup.
  static connect(): ApiClient {
    if (!ApiClient.instance) {
      ApiClient.instance = new ApiClient();
    }
    return ApiClient.instance;
  }

  // ── Raw HTTP ────────────────────────────────────────────────────────────────

  async execute<T>(
    method: string,
    path: string,
    options: { query?: QueryParams; body?: unknown } = {},
  ): Promise<T> {
    const qs = options.query ? buildQueryString(options.query) : "";
    const url = `${this.baseUrl}/${path}${qs}`;

    const response = await fetch(url, {
      method,
      headers: this.headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    // Read body once — can't call response.json() after response.text()
    const text = await response.text();

    if (!response.ok) {
      let errors: JsonApiError[] = [];
      try {
        const parsed = JSON.parse(text) as { errors?: JsonApiError[] };
        errors = parsed.errors ?? [];
      } catch {
        // Some error responses (e.g. 503) are plain text, not JSON
      }
      throw new BooqableApiError(response.status, errors, text);
    }

    // DELETE returns 204 No Content
    if (!text) return undefined as T;
    return JSON.parse(text) as T;
  }

  // ── Convenience methods ─────────────────────────────────────────────────────

  list<T extends JsonApiResource>(path: string, query?: QueryParams) {
    return this.execute<JsonApiResponse<T>>("GET", path, { query });
  }

  fetch<T extends JsonApiResource>(path: string, query?: QueryParams) {
    return this.execute<JsonApiResponse<T>>("GET", path, { query });
  }

  create<T extends JsonApiResource>(path: string, body: unknown, query?: QueryParams) {
    return this.execute<JsonApiResponse<T>>("POST", path, { body, query });
  }

  update<T extends JsonApiResource>(path: string, body: unknown, query?: QueryParams) {
    return this.execute<JsonApiResponse<T>>("PUT", path, { body, query });
  }

  // Booqable uses PATCH (not PUT) for partial updates
  patch<T extends JsonApiResource>(path: string, body: unknown, query?: QueryParams) {
    return this.execute<JsonApiResponse<T>>("PATCH", path, { body, query });
  }

  destroy(path: string) {
    return this.execute<void>("DELETE", path);
  }

  /** Advanced search — POST to /<resource>/search with a JSON conditions body */
  search<T extends JsonApiResource>(path: string, body: unknown, query?: QueryParams) {
    return this.execute<JsonApiResponse<T>>("POST", path, { body, query });
  }
}

export const apiClient = ApiClient.connect();
