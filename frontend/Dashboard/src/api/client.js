// Every request to the .NET API goes through apiFetch (same idea as the storefront's client.js).
// - JSON bodies are stringified; FormData bodies (product create / image upload) are sent as-is
// - every dashboard call is authenticated: adds "Authorization: Bearer <token>"
// - if the token expired, calls /Auth/refresh once and retries the request
// - converts ProblemDetails errors into a readable ApiError
import { getSession, sessionFromAuthResponse, setSession } from "./session";

export class ApiError extends Error {
  constructor(message, status, code, fieldErrors) {
    super(message);
    this.status = status;
    this.code = code; // e.g. "User.InvalidCredentials" — from problem.extensions["code"]
    this.fieldErrors = fieldErrors; // FluentValidation errors: { Name: ["..."] }
  }
}

function messageFromProblem(problem, status) {
  if (problem?.errors) return Object.values(problem.errors).flat().join(" ");
  if (problem?.detail) return problem.detail;
  if (status === 401) return "لازم تسجّل دخول الأول.";
  if (status === 403) return "حسابك مش معاه صلاحية للعملية دي.";
  if (status === 404) return "مش لاقيين اللي بتدوّر عليه.";
  return "حصلت مشكلة في السيرفر، جرّب تاني.";
}

async function send(path, { method, body, token }) {
  const headers = {};
  const isForm = body instanceof FormData;
  // FormData: the browser sets "multipart/form-data; boundary=…" itself
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  try {
    return await fetch(path, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("مش قادرين نوصل للسيرفر. اتأكد إن الـ API شغال.", 0);
  }
}

// Only one refresh at a time: if 3 requests get 401 together, they all wait for the same refresh.
let refreshing = null;

export function refreshSession() {
  const current = getSession();
  if (!current) return Promise.resolve(false);

  refreshing ??= send("/Auth/refresh", {
    method: "POST",
    body: { token: current.token, refreshToken: current.refreshToken },
  })
    .then(async (response) => {
      if (!response.ok) throw new Error("refresh failed");
      setSession(sessionFromAuthResponse(await response.json()));
      return true;
    })
    .catch(() => {
      setSession(null); // refresh token expired or revoked → logged out
      return false;
    })
    .finally(() => {
      refreshing = null;
    });

  return refreshing;
}

async function isTokenProblem(response) {
  try {
    const problem = await response.clone().json();
    return !problem?.code || problem.code === "General.Unauthorized";
  } catch {
    return true; // empty body = the auth middleware rejected the token
  }
}

export async function apiFetch(path, { method = "GET", body, auth = true } = {}) {
  let token;

  if (auth) {
    let session = getSession();
    if (!session) throw new ApiError("لازم تسجّل دخول الأول.", 401);

    // token about to expire (less than 30s left)? renew it before sending
    if (session.expiresAt - Date.now() < 30_000) {
      if (!(await refreshSession())) throw new ApiError("انتهت الجلسة، سجّل دخول تاني.", 401);
      session = getSession();
    }
    token = session.token;
  }

  let response = await send(path, { method, body, token });

  // 401 even with a token → try one refresh, then repeat the same request.
  // Only when the 401 is about the token itself ("General.Unauthorized").
  // Some business errors are also 401 — e.g. PUT api/Users/{id} on a disabled user returns
  // 401 "User.IsDisabled" — and those must NOT log the admin out.
  if (auth && response.status === 401 && (await isTokenProblem(response)) && (await refreshSession())) {
    response = await send(path, { method, body, token: getSession().token });
  }

  // 204 No Content — HandleResult(Result) returns NoContent() on success
  if (response.status === 204) return null;

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    throw new ApiError(messageFromProblem(data, response.status), response.status, data?.code, data?.errors);
  }

  return data;
}

// { pageNumber: 1, searchValue: "", orderStatus: undefined } → "?pageNumber=1"
// Empty values are dropped so the backend gets null (= "no filter").
export function toQuery(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") query.set(key, value);
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}
