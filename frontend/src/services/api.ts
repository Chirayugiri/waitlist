import type {
  ApiErrorDetail,
  ApiErrorPayload,
  AdminWaitlistResponse,
  WaitlistCountResponse,
  WaitlistCreateResponse,
  WaitlistPayload,
} from "../types/waitlist";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details: ApiErrorDetail[];

  constructor(
    message: string,
    status: number,
    code = "API_ERROR",
    details: ApiErrorDetail[] = []
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function parseError(response: Response): Promise<ApiClientError> {
  try {
    const body = (await response.json()) as ApiErrorPayload;
    const message =
      body.error?.message ||
      "We couldn't complete your request right now. Please try again.";
    const code = body.error?.code || `HTTP_${response.status}`;
    const details = body.error?.details ?? [];
    return new ApiClientError(message, response.status, code, details);
  } catch {
    return new ApiClientError(
      response.status >= 500
        ? "Our server is temporarily unavailable. Please try again shortly."
        : "We couldn't complete your request. Please check your details and try again.",
      response.status,
      `HTTP_${response.status}`
    );
  }
}

export async function fetchWaitlistCount(signal?: AbortSignal): Promise<number> {
  const response = await fetch(apiUrl("/api/waitlist/count"), {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  const data = (await response.json()) as WaitlistCountResponse;
  return typeof data.count === "number" ? data.count : 0;
}

export async function submitWaitlistEntry(
  payload: WaitlistPayload
): Promise<WaitlistCreateResponse> {
  let response: Response;
  try {
    response = await fetch(apiUrl("/api/waitlist"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiClientError(
      "Unable to reach the server. Please check your connection and try again.",
      0,
      "NETWORK_ERROR"
    );
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  return (await response.json()) as WaitlistCreateResponse;
}

function encodeBasicCredentials(username: string, password: string): string {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return `Basic ${btoa(binary)}`;
}

export async function fetchAdminWaitlist(
  username: string,
  password: string,
  offset = 0,
  limit = 30
): Promise<AdminWaitlistResponse> {
  let response: Response;
  try {
    response = await fetch(apiUrl(`/api/admin/waitlist?limit=${limit}&offset=${offset}`), {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: encodeBasicCredentials(username, password),
      },
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError("Unable to reach the server. Please try again.", 0, "NETWORK_ERROR");
  }

  if (!response.ok) throw await parseError(response);
  return (await response.json()) as AdminWaitlistResponse;
}
