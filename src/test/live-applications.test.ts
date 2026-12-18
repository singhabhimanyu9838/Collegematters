import { act, renderHook } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import { useApplications } from "@/components/admin/useApplications";
import { applicationsToCsv, filterApplications } from "@/lib/applications";

type Snapshot = {
  docs: { id: string; data: () => Record<string, unknown> }[];
  metadata: { fromCache: boolean };
};
const listener = vi.hoisted(() => ({
  next: vi.fn<(rows: Snapshot) => void>(),
  fail: vi.fn<() => void>(),
  stop: vi.fn(),
}));
vi.mock("@/lib/firebase", () => ({ db: {} }));
vi.mock("firebase/firestore", () => ({
  query: vi.fn(),
  orderBy: vi.fn(),
  collection: vi.fn(),
  onSnapshot: (
    _query: unknown,
    _options: unknown,
    next: (rows: Snapshot) => void,
    error: () => void,
  ) => {
    listener.next.mockImplementation(next);
    listener.fail.mockImplementation(error);
    return listener.stop;
  },
}));
it("updates the dashboard, filters and export from live snapshots and unsubscribes", () => {
  const { result, unmount } = renderHook(() => useApplications());
  expect(result.current.isPending).toBe(true);
  const data = {
    full_name: "Test Guest",
    email: "guest@example.org",
    whatsapp_number: "+919876543210",
    country_iso: "IN",
    country_code: "+91",
    application_status: "New",
    whatsapp_consent: true,
    created_at: "2026-12-19T00:00:00Z",
    guest_mail: "Pending",
  };
  const emit = (rows: Record<string, unknown>[], fromCache = false) =>
    act(() =>
      listener.next({
        docs: rows.map((row) => ({ id: "one", data: () => row })),
        metadata: { fromCache },
      }),
    );
  emit([data], true);
  expect(result.current.cached).toBe(true);
  emit([{ ...data, application_status: "Confirmed", guest_mail: "Accepted by Gmail" }]);
  expect(result.current.cached).toBe(false);
  const matches = filterApplications(result.current.applications, {
    q: "guest@example.org",
    status: "Confirmed",
  });
  expect(matches).toHaveLength(1);
  expect(applicationsToCsv(matches)).toContain("Accepted by Gmail");
  emit([]);
  expect(result.current.applications).toEqual([]);
  emit([data]);
  act(() => listener.fail());
  expect(result.current.isError).toBe(true);
  expect(result.current.applications).toEqual([]);
  unmount();
  expect(listener.stop).toHaveBeenCalledOnce();
});
