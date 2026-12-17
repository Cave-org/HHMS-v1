/**
 * The one place the app gets its data from.
 *
 * Today only the mock adapter exists. When the backend is ready:
 *   1. Add `src/lib/api/http/` implementing `StudentApi` and `AuthApi`
 *      (send cookies with `credentials: "include"`, parse every response with
 *      a zod schema, map HTTP status codes to `ApiError` codes).
 *   2. Choose it below based on `NEXT_PUBLIC_DATA_SOURCE`.
 * Screens call `studentApi()` / `authApi()` from here and never change.
 */

import { createMockApis } from "./mock/mock-api";
import { SCENARIOS, type Scenario } from "./mock/seed";
import type { AuthApi, StudentApi } from "./types";

export { ApiError, errorMessage } from "./types";
export type { ApiErrorCode, AuthApi, StudentApi } from "./types";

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

/* ---------- Adapter selection ---------- */

function createApis(): { student: StudentApi; auth: AuthApi } {
  if (DATA_SOURCE === "mock") return createMockApis({ scenario: readMockScenario() });
  throw new Error(`Unknown NEXT_PUBLIC_DATA_SOURCE "${DATA_SOURCE}". Only "mock" exists so far.`);
}

let apis: { student: StudentApi; auth: AuthApi } | null = null;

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

/** Sign-in, sign-out and password reset. */
export function authApi(): AuthApi {
  return getApis().auth;
}
