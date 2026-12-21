/**
 * The one place the app gets its data from.
 *
 * Today only the mock adapter exists. When the backend is ready:
 *   1. Add `src/lib/api/http/` implementing `StudentApi`, `AdminApi` and `AuthApi`
 *      (send cookies with `credentials: "include"`, parse every response with
 *      a zod schema, map HTTP status codes to `ApiError` codes).
 *   2. Choose it below based on `NEXT_PUBLIC_DATA_SOURCE`.
 * Screens call `studentApi()` / `adminApi()` / `authApi()` from here and never change.
 */

import { createMockApis, type MockApis } from "./mock/mock-api";
import { SCENARIOS, type Scenario } from "./mock/seed";
import { ApiError, type AdminApi, type AuthApi, type PublicApi, type Role, type StudentApi } from "./types";

export { ApiError, errorMessage } from "./types";
export type { AdminApi, ApiErrorCode, AuthApi, PublicApi, Role, Session, StudentApi } from "./types";

const DATA_SOURCE = process.env.NEXT_PUBLIC_DATA_SOURCE ?? "mock";

/* ---------- Mock preview scenarios (development only) ---------- */

const SCENARIO_KEY = "hhms.mockScenario";

export const mockScenarios = SCENARIOS;
export type MockScenario = Scenario;

export function readMockScenario(): Scenario {
  if (typeof window === "undefined") return "resident";
  try {
    const stored = window.localStorage.getItem(SCENARIO_KEY);
    return stored && stored in SCENARIOS ? (stored as Scenario) : "resident";
  } catch {
    return "resident"; // storage can be blocked (private mode, iframes)
  }
}

export function saveMockScenario(scenario: Scenario) {
  try {
    window.localStorage.setItem(SCENARIO_KEY, scenario);
  } catch {
    // ignore: the switcher simply won't persist
  }
}

/** Who the preview treats as signed in, so it survives a page reload. Mock only. */
const SESSION_KEY = "hhms.mockSession";

function readMockSession(): Role | null | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const stored = window.localStorage.getItem(SESSION_KEY);
    if (stored === "student" || stored === "staff") return stored;
    if (stored === "signed_out") return null;
  } catch {
    // storage blocked: start with the default
  }
  return undefined;
}

function saveMockSession(session: Role | null) {
  try {
    window.localStorage.setItem(SESSION_KEY, session ?? "signed_out");
  } catch {
    // ignore
  }
}

/* ---------- Expired sessions ---------- */

let onUnauthorized: (() => void) | null = null;

/**
 * Called whenever a signed-in API says the session is gone (`unauthorized`).
 * The dashboard and office layouts register a handler that sends the person
 * to the log-in page. Returns a function that removes the handler.
 */
export function setUnauthorizedHandler(handler: () => void): () => void {
  onUnauthorized = handler;
  return () => {
    if (onUnauthorized === handler) onUnauthorized = null;
  };
}

/**
 * Wraps every method of an adapter so an `unauthorized` error also triggers
 * the handler above. Adapters must be plain objects of async functions.
 */
function watchSession<T extends object>(api: T): T {
  const wrapped = {} as Record<string, unknown>;
  for (const [name, fn] of Object.entries(api)) {
    if (typeof fn !== "function") continue;
    wrapped[name] = (...args: unknown[]) =>
      (fn as (...a: unknown[]) => Promise<unknown>).apply(api, args).catch((err: unknown) => {
        if (err instanceof ApiError && err.code === "unauthorized") onUnauthorized?.();
        throw err;
      });
  }
  return wrapped as T;
}

/* ---------- Adapter selection ---------- */

type Apis = MockApis;

function createApis(): Apis {
  if (DATA_SOURCE === "mock") {
    const mock = createMockApis({
      scenario: readMockScenario(),
      session: readMockSession(),
      onSessionChange: saveMockSession,
    });
    // Sign-in calls are left alone: a wrong password is `unauthorized` too.
    return { ...mock, student: watchSession(mock.student), admin: watchSession(mock.admin) };
  }
  throw new Error(`Unknown NEXT_PUBLIC_DATA_SOURCE "${DATA_SOURCE}". Only "mock" exists so far.`);
}

let apis: Apis | null = null;

function getApis() {
  apis ??= createApis();
  return apis;
}

/** Start again from the current scenario (used by the dev scenario switcher). */
export function resetMockApis() {
  apis = null;
}

export const isMockData = DATA_SOURCE === "mock";

/**
 * The student data API. Call it where you use it, e.g.
 * `await studentApi().makePayment(input)`. Created on first use, in the browser.
 */
export function studentApi(): StudentApi {
  return getApis().student;
}

/**
 * The hall office API. Shares data with `studentApi()` in the mock, so
 * approving a student here lets them book on their dashboard.
 */
export function adminApi(): AdminApi {
  return getApis().admin;
}

/** What anyone can see without signing in, e.g. rooms on the landing page. */
export function publicApi(): PublicApi {
  return getApis().public;
}

/** Sign-in, sign-out and password reset. */
export function authApi(): AuthApi {
  return getApis().auth;
}
