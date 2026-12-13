import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";

import { guestApplicationSchema } from "@/lib/applications";
import { submitGuestApplication } from "@/lib/applications.functions";
import { DEFAULT_COUNTRY, countryOptions, normalizePhone } from "@/lib/phone";
import { Eyebrow, Headline, container } from "./primitives";

type FieldErrors = Partial<
  Record<"fullName" | "phone" | "profession" | "consent" | "form", string>
>;

const fieldClass =
  "h-14 w-full border border-input bg-transparent px-4 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-foreground focus:outline-hidden focus:ring-1 focus:ring-ring";
const labelClass = "eyebrow mb-3 block text-muted-foreground";

function ErrorText({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-sm text-destructive">
      {message}
    </p>
  );
}

function SuccessScreen({ onReset }: { onReset: () => void }) {
  return (
    <div role="status" className="border border-border p-8 md:p-12">
      <p className="eyebrow text-muted-foreground">Application received</p>
      <h3 className="headline mt-6 text-4xl md:text-5xl">
        You&rsquo;re one step closer to a great conversation.
      </h3>
      <div className="mt-6 space-y-3 leading-relaxed text-muted-foreground">
        <p>Thank you for showing interest in College Matters.</p>
        <p>We&rsquo;ve received your details. Our team will connect with you on WhatsApp soon.</p>
      </div>
      <a
        href="#top"
        onClick={onReset}
        className="mt-10 inline-flex bg-foreground px-7 py-4 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-background transition-colors hover:bg-foreground/85"
      >
        Back to homepage
      </a>
    </div>
  );
}

export function GuestForm({ source, disabled = false }: { source: string; disabled?: boolean }) {
  const countries = useMemo(() => countryOptions(), []);
  const [countryNames, setCountryNames] = useState<Intl.DisplayNames | null>(null);
  const [fullName, setFullName] = useState("");
  const [countryIso, setCountryIso] = useState(DEFAULT_COUNTRY);
  const [phone, setPhone] = useState("");
  const [profession, setProfession] = useState("");
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [done, setDone] = useState(false);

  // Country names come from the browser, so they are filled in after the page loads.
  useEffect(() => {
    setCountryNames(new Intl.DisplayNames(["en"], { type: "region" }));
  }, []);

  const submit = useServerFn(submitGuestApplication);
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
      countryIso,
      phone,
      profession,
      consent,
      source,
      trap,
    });
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          field === "fullName" ||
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
    setPhone("");
    setProfession("");
    setConsent(false);
    setErrors({});
  }

  return (
    <section id="apply" className="dark bg-background py-24 text-foreground md:py-36">
      <div className={`${container} grid gap-14 lg:grid-cols-12 lg:gap-10`}>
        <div className="lg:col-span-6">
          <Eyebrow>Guest application</Eyebrow>
          <Headline className="mt-6">Let&rsquo;s make your experience count.</Headline>
          <div className="mt-8 max-w-md space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>Have something meaningful to share with students?</p>
            <p>We&rsquo;d love to hear from you.</p>
            <p>Fill in your details and our team will connect with you on WhatsApp.</p>
          </div>
          <p className="mt-10 text-sm text-muted-foreground">
            Takes less than 30 seconds. Guest participation is completely free.
          </p>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          {done ? (
            <SuccessScreen onReset={reset} />
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-7">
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
                      <option
                        key={country.iso}
                        value={country.iso}
                        className="bg-background text-foreground"
                      >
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

              {/* Hidden from people; bots tend to fill it in. */}
              <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
                <label htmlFor="guest-company-site">Company website</label>
                <input
                  id="guest-company-site"
                  name="company_site"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={trap}
                  onChange={(event) => setTrap(event.target.value)}
                />
              </div>

              <div>
                <label className="flex cursor-pointer items-start gap-4 text-[0.9375rem] leading-relaxed">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                    aria-describedby="guest-consent-error"
                    className="mt-1 size-5 shrink-0 cursor-pointer accent-foreground"
                  />
                  <span>I agree to be contacted on WhatsApp regarding podcast participation.</span>
                </label>
                <ErrorText id="guest-consent-error" message={errors.consent} />
              </div>

              <ErrorText id="guest-form-error" message={errors.form} />

              <button
                type="submit"
                disabled={mutation.isPending || disabled}
                className="inline-flex h-14 w-full cursor-pointer items-center justify-center gap-3 bg-foreground px-7 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-background transition-colors hover:bg-foreground/85 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {mutation.isPending && (
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                )}
                {mutation.isPending ? "Sending" : "Let's connect"}
              </button>
              {disabled && (
                <p className="text-sm text-muted-foreground">
                  The form is switched off in this preview.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
