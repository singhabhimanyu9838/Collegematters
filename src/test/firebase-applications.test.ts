import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { storeGuestApplication } from "@/lib/applications.server";
import type { GuestApplicationInput } from "@/lib/applications";

const mocks = vi.hoisted(() => ({
  send: vi.fn(),
  mailStatus: vi.fn(),
  update: vi.fn(),
  create: vi.fn(),
  read: vi.fn(),
  where: vi.fn(),
}));
vi.mock("../../functions/smtp", () => ({ createTransport: () => ({ sendMail: mocks.send }) }));
vi.mock("../../functions/db", () => ({
  getFirestore: () => ({
    collection: () => ({
      where: mocks.where,
      doc: (id: string) => ({ id, update: mocks.mailStatus }),
    }),
    runTransaction: (operation: (tx: unknown) => Promise<boolean>) =>
      operation({ update: mocks.update, get: mocks.read, create: mocks.create }),
  }),
}));
const input: GuestApplicationInput = {
  email: "guest@example.org",
  fullName: "Test Guest",
  phone: "9876543210",
  countryIso: "IN",
  consent: true,
  profession: "",
  source: "direct",
  trap: "",
};
beforeEach(() => {
  mocks.mailStatus.mockResolvedValue(undefined);
  mocks.send.mockResolvedValue({ accepted: ["test@example.org"] });
});
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllEnvs();
});
it("rejects invalid phone numbers before reading Firestore", async () => {
  expect(await storeGuestApplication({ ...input, phone: "1234" })).toMatchObject({
    ok: false,
    field: "phone",
  });
  expect(mocks.read).not.toHaveBeenCalled();
});
it("acknowledges a recent duplicate without creating another document", async () => {
  mocks.read.mockResolvedValue({ docs: [{ get: () => new Date().toISOString() }] });
  expect(await storeGuestApplication(input)).toMatchObject({ ok: true });
  expect(mocks.where).toHaveBeenCalledWith("whatsapp_number", "==", "+919876543210");
  expect(mocks.create).not.toHaveBeenCalled();
});
it.each([
  ["", "New"],
  ["bot", "Archived"],
])("stores a submission with trap %s as %s", async (trap, status) => {
  vi.stubEnv("SMTP_APP_PASSWORD", "test");
  mocks.read.mockResolvedValue({ docs: [{ get: () => "2000-01-01T00:00:00Z" }] });
  expect(await storeGuestApplication({ ...input, trap })).toMatchObject({ ok: true });
  expect(mocks.send).toHaveBeenCalledTimes(trap ? 0 : 2);
  if (!trap) {
    expect(mocks.send).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        from: expect.objectContaining({ address: "singhabhimanyu9838@gmail.com" }),
        to: "singhabhi983886@gmail.com",
        replyTo: input.email,
      }),
    );
    expect(mocks.send).toHaveBeenNthCalledWith(2, expect.objectContaining({ to: input.email }));
  }
  expect(mocks.create).toHaveBeenCalledWith(
    expect.objectContaining({ id: expect.any(String) }),
    expect.objectContaining({
      application_status: status,
      whatsapp_consent: true,
      whatsapp_number: "+919876543210",
    }),
  );
});
it("does not resend confirmation to a recent email from another phone", async () => {
  vi.stubEnv("SMTP_APP_PASSWORD", "test");
  mocks.read
    .mockResolvedValueOnce({ docs: [] })
    .mockResolvedValueOnce({ docs: [{ get: () => new Date().toISOString() }] });
  expect(await storeGuestApplication(input)).toMatchObject({ ok: true });
  expect(mocks.send).toHaveBeenCalledTimes(1);
  expect(mocks.send).toHaveBeenCalledWith(
    expect.objectContaining({ to: "singhabhi983886@gmail.com" }),
  );
});
it("keeps the application if Gmail rejects a message", async () => {
  vi.stubEnv("SMTP_APP_PASSWORD", "test");
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    mocks.read.mockResolvedValue({ docs: [] });
    mocks.send.mockRejectedValueOnce(new Error("SMTP unavailable"));
    expect(await storeGuestApplication(input)).toMatchObject({ ok: true });
    expect(mocks.create).toHaveBeenCalledOnce();
    expect(mocks.send).toHaveBeenCalledTimes(2);
    expect(mocks.mailStatus).toHaveBeenCalledWith({
      owner_mail: "Failed",
      guest_mail: "Accepted by Gmail",
    });
    expect(log).toHaveBeenCalledWith("Owner notification failed");
  } finally {
    log.mockRestore();
  }
});
it.each(["singhabhimanyu9838@gmail.com", "singhabhi983886@gmail.com"])(
  "confirms valid applications from %s even after a flagged attempt",
  async (email) => {
    vi.stubEnv("SMTP_APP_PASSWORD", "test");
    mocks.read.mockResolvedValue({
      docs: [
        { get: (field: string) => (field === "bot_flagged" ? true : new Date().toISOString()) },
      ],
    });
    await storeGuestApplication({ ...input, email });
    expect(mocks.send).toHaveBeenCalledTimes(2);
    expect(mocks.send).toHaveBeenNthCalledWith(2, expect.objectContaining({ to: email }));
  },
);
it.each([
  [1, false, input.email, 0],
  [6, false, input.email, 2],
  [6, true, input.email, 0],
  [6, false, "another@example.org", 0],
] as const)(
  "handles a duplicate after %i minutes, retry used %s, email %s",
  async (minutes, used, email, count) => {
    vi.stubEnv("SMTP_APP_PASSWORD", "test");
    const fields: Record<string, unknown> = {
      email,
      created_at: new Date(Date.now() - minutes * 60000).toISOString(),
      mail_retry_at: used,
      full_name: "Original guest",
    };
    mocks.read.mockResolvedValue({
      docs: [{ id: "existing", ref: "existing", get: (field: string) => fields[field] }],
    });
    const result = await storeGuestApplication(input);
    expect(result).toMatchObject({ ok: true, notice: expect.any(String) });
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.update).toHaveBeenCalledTimes(count ? 1 : 0);
    expect(mocks.send).toHaveBeenCalledTimes(count);
    if (count)
      expect(mocks.send).toHaveBeenCalledWith(
        expect.objectContaining({ text: expect.stringContaining("Original guest") }),
      );
  },
);
