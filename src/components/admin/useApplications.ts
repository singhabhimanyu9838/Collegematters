import { useEffect, useState } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { GuestApplication } from "@/lib/applications";
export function useApplications() {
  const [state, setState] = useState<{
    applications: GuestApplication[];
    isPending: boolean;
    isError: boolean;
    cached: boolean;
  }>({ applications: [], isPending: true, isError: false, cached: false });
  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "guest_applications"), orderBy("created_at", "desc")),
        { includeMetadataChanges: true },
        (rows) => {
          const applications = rows.docs.map((row) => {
            const d = row.data();
            return {
              id: row.id,
              full_name: d["full_name"],
              email: d["email"] ?? null,
              country_iso: d["country_iso"] ?? null,
              owner_mail: d["owner_mail"] ?? null,
              guest_mail: d["guest_mail"] ?? null,
              mail_retry_at: d["mail_retry_at"] ?? null,
              bot_flagged: d["bot_flagged"] ?? null,
              whatsapp_number: d["whatsapp_number"],
              country_code: d["country_code"],
              profession: d["profession"],
              whatsapp_consent: d["whatsapp_consent"],
              application_status: d["application_status"],
              source: d["source"],
              created_at: d["created_at"],
            };
          });
          setState({
            applications,
            isPending: false,
            isError: false,
            cached: rows.metadata.fromCache,
          });
        },
        () => setState({ applications: [], isPending: false, isError: true, cached: false }),
      ),
    [],
  );
  return state;
}
