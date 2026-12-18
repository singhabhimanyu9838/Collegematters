import { describe, it, expect, vi } from "vitest";
import api from "../../api/college";
import { storeGuestApplication } from "@/lib/applications.server";
vi.mock("firebase-admin/app", () => ({ getApps: () => [{}] }));
vi.mock("@/lib/applications.server", () => ({
  storeGuestApplication: vi.fn(async () => ({ ok: true })),
}));
vi.mock("@/lib/site-content.server", () => ({
  loadEpisodes: async () => [{ id: "episode", title: "Test" }],
}));
const url = "https://example.org/api/college";
function submit(body: string) {
  return api.fetch(
    new Request(url, { method: "POST", headers: { "Content-Type": "application/json" }, body }),
  );
}
describe("Vercel endpoints", () => {
  it("rejects invalid requests before storage", async () => {
    vi.clearAllMocks();
    for (const payload of ["{", "{}"]) expect((await submit(payload)).status).toBe(400);
    expect((await submit("x".repeat(8193))).status).toBe(413);
    expect(storeGuestApplication).not.toHaveBeenCalled();
  });
  it("passes validated input to the shared guest handler", async () => {
    const input = {
      email: "guest@example.org",
      phone: "9876543210",
      countryIso: "IN",
      fullName: "Test Guest",
      consent: true,
      profession: "",
      source: "direct",
      trap: "",
    };
    const result = await submit(JSON.stringify(input));
    expect(await result.json()).toEqual({ ok: true });
    expect(storeGuestApplication).toHaveBeenCalledWith(input);
  });
  it("handles playlist queries separately", async () => {
    expect((await api.fetch(new Request(url))).status).toBe(400);
    const result = await api.fetch(new Request(url + "?playlistId=PL123456789"));
    expect(await result.json()).toEqual([{ id: "episode", title: "Test" }]);
  });
});
