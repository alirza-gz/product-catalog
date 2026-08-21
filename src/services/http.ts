import {
  API_BASE_URL,
  API_REVALIDATE_SECONDS,
  API_TIMEOUT_MS,
} from "@/lib/config";

export interface ApiErrorOptions {
  status?: number;
  url?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly url: string;

  constructor(message: string, { status = 0, url = "" }: ApiErrorOptions = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.url = url;
  }
}

function messageForStatus(status: number): string {
  if (status === 404) return "The requested resource was not found.";
  if (status === 429) return "Too many requests. Please wait a moment and try again.";
  if (status >= 500) return "The server is currently unavailable. Please try again shortly.";
  return `Request failed with status ${status}.`;
}

interface ErrorBody {
  message?: unknown;
}

export async function apiRequest<TResponse>(path: string): Promise<TResponse> {
  const url = `${API_BASE_URL}${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
      next: { revalidate: API_REVALIDATE_SECONDS },
    });
  } catch {
    throw new ApiError(
      "Network request failed. Please check your connection and try again.",
      { url },
    );
  }

  if (!response.ok) {
    let message = messageForStatus(response.status);
    try {
      const body = (await response.json()) as ErrorBody;
      if (typeof body.message === "string" && body.message.length > 0) {
        message = body.message;
      }
    } catch {
      // Non-JSON error body; keep the status-based fallback message.
    }
    throw new ApiError(message, { status: response.status, url });
  }

  try {
    return (await response.json()) as TResponse;
  } catch {
    throw new ApiError("Received an invalid response from the server.", {
      status: response.status,
      url,
    });
  }
}
