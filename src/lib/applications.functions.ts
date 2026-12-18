import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";
import type { GuestApplicationInput } from "./applications";
import type { SubmitResult } from "./applications.server";
export async function submitGuestApplication({ data }: { data: GuestApplicationInput }) {
  if (import.meta.env.MODE === "vercel") {
    const response = await fetch("/api/college", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Application request failed");
    const result: SubmitResult = await response.json();
    return result;
  }
  return (
    await httpsCallable<GuestApplicationInput, SubmitResult>(
      functions,
      "submitGuestApplication",
    )(data)
  ).data;
}
