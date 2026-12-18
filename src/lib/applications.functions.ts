import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";
import type { GuestApplicationInput } from "./applications";
import type { SubmitResult } from "./applications.server";
export async function submitGuestApplication({ data }: { data: GuestApplicationInput }) {
  return (
    await httpsCallable<GuestApplicationInput, SubmitResult>(
      functions,
      "submitGuestApplication",
    )(data)
  ).data;
}
