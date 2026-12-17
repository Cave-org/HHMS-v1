"use client";

import { useState } from "react";
import {
  isMockData,
  mockScenarios,
  readMockScenario,
  resetMockApis,
  saveMockScenario,
  type MockScenario,
} from "@/lib/api";
import { useDashboard } from "./DashboardStore";

/**
 * DEVELOPMENT ONLY. Switches the mock data between account states so every
 * screen can be checked. Not rendered in production builds or with real data.
 */
export default function DevScenarioSwitcher() {
  if (process.env.NODE_ENV !== "development" || !isMockData) return null;
  return <Switcher />;
}

function Switcher() {
  const { reload } = useDashboard();
  const [scenario, setScenario] = useState<MockScenario>(() => readMockScenario());

  return (
    <div className="fixed bottom-24 left-4 z-50 rounded-2xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 shadow-sm lg:bottom-4 lg:left-auto lg:right-4">
      <label htmlFor="dev-scenario" className="mr-2 font-medium">
        Dev preview
      </label>
      <select
        id="dev-scenario"
        value={scenario}
        onChange={(e) => {
          const next = e.target.value as MockScenario;
          setScenario(next);
          saveMockScenario(next);
          resetMockApis();
          reload();
        }}
        className="rounded-lg border border-amber-300 bg-white px-2 py-1 text-xs"
      >
        {(Object.keys(mockScenarios) as MockScenario[]).map((key) => (
          <option key={key} value={key}>
            {mockScenarios[key]}
          </option>
        ))}
      </select>
    </div>
  );
}
