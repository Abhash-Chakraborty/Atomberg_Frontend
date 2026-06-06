const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/$/, '') || '';

function dedupe(values: string[]) {
  return values.filter((value, index) => Boolean(value) && values.indexOf(value) === index);
}

function getApiBaseCandidates() {
  if (typeof window === 'undefined') {
    return [configuredBaseUrl || 'http://localhost:8011'];
  }

  const sameOrigin = window.location.origin.replace(/\/$/, '');

  return dedupe([configuredBaseUrl, sameOrigin]);
}

async function parseJsonResponse<T>(response: Response, target: string): Promise<T> {
  const contentType = response.headers.get('content-type') || '';
  const body = await response.text();

  if (!contentType.toLowerCase().includes('application/json')) {
    const preview = body.slice(0, 80).replace(/\s+/g, ' ').trim();
    throw new Error(
      `Expected JSON from ${target} but received ${contentType || 'unknown content type'}${preview ? ` (${preview})` : ''}`,
    );
  }

  return JSON.parse(body) as T;
}

async function requestJSON<T>(path: string, init?: RequestInit): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const candidates = getApiBaseCandidates();
  const errors: string[] = [];

  for (const baseUrl of candidates) {
    const target = `${baseUrl}${normalizedPath}`;

    try {
      const response = await fetch(target, init);
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      return await parseJsonResponse<T>(response, target);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Request failed';
      errors.push(`${target} -> ${message}`);
    }
  }

  throw new Error(`Unable to load data from the API. Attempts: ${errors.join(' | ')}`);
}

export async function fetchJSON<T>(path: string): Promise<T> {
  return requestJSON<T>(path);
}

export async function postJSON<T>(path: string): Promise<T> {
  return requestJSON<T>(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

export const BASE_URL = configuredBaseUrl;
