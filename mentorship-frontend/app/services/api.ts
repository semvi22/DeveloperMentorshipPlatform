const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081";

async function sendRequest(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token")
      : null;

  return fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
}

// For endpoints that return JSON
export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await sendRequest(endpoint, options);

  const text = await response.text();
let data: any = text;
try {
  data = JSON.parse(text);
} catch {
  // plain text response, such as the login token
}

if (!response.ok) {
  throw new Error(
    data?.message || data?.error || (typeof data === "string" && data) ||
      `Request Failed: ${response.status}`
  );
}

  return data as T;
}

// For endpoints that return plain text, such as the JWT login response
export async function apiRequestText(
  endpoint: string,
  options: RequestInit = {}
): Promise<string> {
  const response = await sendRequest(endpoint, options);
  const data = await response.text();

  if (!response.ok) {
    throw new Error(data || `Request failed: ${response.status}`);
  }

  return data;
}