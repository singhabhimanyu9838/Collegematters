import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check, Loader2 } from "lucide-react";

import { guestApplicationSchema } from "@/lib/applications";
import { submitGuestApplication } from "@/lib/applications.functions";
import { DEFAULT_COUNTRY, countryOptions, normalizePhone } from "@/lib/phone";

type FieldErrors = Partial<
  Record<"fullName" | "email" | "phone" | "profession" | "consent" | "form", string>
>;

const fieldClass =
  "h-12 w-full rounded-xl border border-border bg-surface px-4 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-hidden focus:ring-1 focus:ring-ring";
const labelClass = "eyebrow mb-2.5 block text-muted-foreground";

function ErrorText({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-sm text-destructive">
      {message}
    </p>
  );
}

function SuccessScreen({ onReset, notice }: { onReset: () => void; notice: string | undefined }) {
  return (
    <div role="status" className="py-6 text-center">
      <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Check aria-hidden="true" className="size-7" />
      </span>
      <h3 className="headline mt-6 text-2xl md:text-3xl">
        Thank you for your interest in College Matters!
      </h3>
      <p className="mx-auto mt-4 max-w-sm leading-relaxed text-muted-foreground">
        {notice ?? "Our team will connect with you on WhatsApp soon."}
      </p>
      <a
        href="#top"
        onClick={onReset}
        className="mt-8 inline-flex text-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        Back to the start
      </a>
    </div>
  );
}

export function GuestForm({ source, disabled = false }: { source: string; disabled?: boolean }) {
  const countries = useMemo(() => countryOptions(), []);
  const [countryNames, setCountryNames] = useState<Intl.DisplayNames | null>(null);
  const [fullName, setFullName] = useState("");
  const [countryIso, setCountryIso] = useState(DEFAULT_COUNTRY);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [profession, setProfession] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [done, setDone] = useState(false);

  // Country names come from the browser, so they are filled in after the page loads.
  useEffect(() => {
    setCountryNames(new Intl.DisplayNames(["en"], { type: "region" }));
  }, []);

  const submit = submitGuestApplication;
  const mutation = useMutation({
    mutationFn: submit,
    onSuccess: (result) => {
      if (result.ok) {
        setDone(true);
        return;
      }
      setErrors({ [result.field]: result.message });
    },
    onError: () => {
      setErrors({
        form: "We couldn't send your details. Please check your connection and try again.",
      });
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending || disabled) return;

    const parsed = guestApplicationSchema.safeParse({
      fullName,
      email,
      countryIso,
      phone,
      profession,
      consent,
      source,
      trap: new FormData(event.currentTarget).get("extra_check") ?? "",
    });
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          field === "fullName" ||
          field === "email" ||
          field === "phone" ||
          field === "profession" ||
          field === "consent"
        ) {
          next[field] ??= issue.message;
        } else {
          next.form ??= issue.message;
        }
      }
      setErrors(next);
      return;
    }
    if (!normalizePhone(countryIso, phone)) {
      setErrors({
        phone: "That doesn't look like a valid WhatsApp number for the selected country.",
      });
      return;
    }
    setErrors({});
    mutation.mutate({ data: parsed.data });
  }

  function reset() {
    setDone(false);
    setFullName("");
    setEmail("");
    setPhone("");
    setProfession("");
    setConsent(false);
    setErrors({});
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
      {done ? (
        <SuccessScreen
          onReset={reset}
          notice={mutation.data?.ok ? mutation.data.notice : undefined}
        />
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor="guest-name" className={labelClass}>
              Full name
            </label>
            <input
              id="guest-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={120}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              aria-invalid={errors.fullName !== undefined}
              aria-describedby="guest-name-error"
              className={fieldClass}
            />
            <ErrorText id="guest-name-error" message={errors.fullName} />
          </div>

          <div>
            <label htmlFor="guest-email" className={labelClass}>
              Email for confirmation
            </label>
            <input
              id="guest-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={errors.email !== undefined}
              aria-describedby="guest-email-error"
              className={fieldClass}
            />
            <ErrorText id="guest-email-error" message={errors.email} />
          </div>
          <div>
            <label htmlFor="guest-phone" className={labelClass}>
              WhatsApp number
            </label>
            <div className="grid grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)] gap-3">
              <select
                aria-label="Country code"
                name="country"
                autoComplete="country"
                value={countryIso}
                onChange={(event) => setCountryIso(event.target.value)}
                className={`${fieldClass} cursor-pointer px-3`}
              >
                {countries.map((country) => (
                  <option key={country.iso} value={country.iso} className="bg-card text-foreground">
                    {country.dialCode} {countryNames?.of(country.iso) ?? country.iso}
                  </option>
                ))}
              </select>
              <input
                id="guest-phone"
                name="tel"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                maxLength={24}
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                aria-invalid={errors.phone !== undefined}
                aria-describedby="guest-phone-error"
                className={fieldClass}
              />
            </div>
            <ErrorText id="guest-phone-error" message={errors.phone} />
          </div>

          <div>
            <label htmlFor="guest-profession" className={labelClass}>
              What do you do?{" "}
              <span className="normal-case tracking-normal opacity-70">(optional)</span>
            </label>
            <input
              id="guest-profession"
              name="organization-title"
              type="text"
              autoComplete="organization-title"
              maxLength={200}
              value={profession}
              onChange={(event) => setProfession(event.target.value)}
              aria-describedby="guest-profession-error"
              className={fieldClass}
            />
            <ErrorText id="guest-profession-error" message={errors.profession} />
          </div>

          {/* Keep this out of the browser?s contact autofill fields. */}
          <input type="hidden" name="extra_check" defaultValue="" autoComplete="off" />

          <div>
            <label className="flex cursor-pointer items-start gap-3 text-sm text-muted-foreground leading-relaxed">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                aria-describedby="guest-consent-error"
                className="mt-1 size-5 shrink-0 cursor-pointer accent-primary"
              />
              <span>I agree to be contacted on WhatsApp regarding podcast participation.</span>
            </label>
            <ErrorText id="guest-consent-error" message={errors.consent} />
          </div>

          <ErrorText id="guest-form-error" message={errors.form} />

          <button
            type="submit"
            disabled={mutation.isPending || disabled}
            className="inline-flex h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-sm bg-primary px-7 text-sm font-extrabold uppercase tracking-wide text-primary-foreground transition hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isPending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
            {mutation.isPending ? "Sending" : "Submit application"}
          </button>
          {disabled && (
            <p className="text-sm text-muted-foreground">
              The form is switched off in this preview.
            </p>
          )}
        </form>
      )}
    </div>
  );
}
