import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { useStore } from "@/features/store";

// Un venerdì fisso: le date delle schermate non dipendono da quando girano i test.
beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  vi.setSystemTime(new Date(2026, 11, 18, 9, 0));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  // Lo store è un singleton di modulo (e persiste su localStorage).
  useStore.getState().reset();
  localStorage.clear();
});
