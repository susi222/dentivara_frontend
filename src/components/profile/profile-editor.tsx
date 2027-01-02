"use client";

import { PageSpinner } from "@/components/ui/page-spinner";
import { ProfileArt } from "@/components/illustrations/images";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  CloudCheck,
  ExternalLink,
  FileText,
  GraduationCap,
  IdCard,
  Languages,
  LoaderCircle,
  type LucideIcon,
  Mail,
  MapPin,
  Minus,
  Plus,
  ScrollText,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LoadError } from "@/components/status/load-error";
import { FreeReadinessNote } from "@/components/plans/free-readiness-note";
import { LockedTag, UpgradeLink } from "@/components/plans/locked";
import { useFreeLimits } from "@/components/plans/use-plan";
import { initials } from "@/components/layout/profile-menu";
import { announceReadiness } from "@/components/readiness/readiness-badge";
import { ReadinessRing } from "@/components/readiness/readiness-ring";
import { ReadinessSteps } from "@/components/readiness/readiness-steps";
import { CAAPID_URL, DENTPIN_URL } from "@/content/caapid";
import { api, ApiError, type FieldErrors } from "@/lib/profile/api";
import {
  DOCUMENT_STATUS_LABELS,
  EVALUATION_STATUS_LABELS,
  GENDER_LABELS,
  STATE_OPTIONS,
  STATE_TIME_ZONE,
  TIME_ZONE_LABELS,
  type Profile,
  type ProfileUpdate,
  type Readiness,
} from "@/lib/profile/types";
import { PhoneFields } from "@/components/auth/phone-fields";
import { internationalPhone, phoneProblem, splitPhone } from "@/lib/auth/phone";
import { EmailChoice } from "./email-choice";
import { YourData } from "./your-data";

type Editable = keyof ProfileUpdate;
/** Form values: text inputs and choices hold strings ("" = empty); switches hold booleans. */
type Draft = Record<Editable, string | boolean>;
type Loaded = { profile: Profile; readiness: Readiness };
type SaveState = "idle" | "saving" | "saved" | "invalid" | "error";

const NUMBER_FIELDS = new Set<Editable>([
  "toeflIbtScore",
  "toeflBandScore",
  "eceGpa",
  "wesGpa",
  "lettersCount",
]);
const NULLABLE_TEXT = new Set<Editable>(["state", "gender", "timeZone"]);

/** Autosave waits this long after the last change (typing a score, a name…). */
const SAVE_DELAY_MS = 700;

function toDraft(profile: Profile): Draft {
  const { email: _email, ...fields } = profile;
  void _email;
  return Object.fromEntries(
    Object.entries(fields).map(([key, value]) => [
      key,
      typeof value === "boolean" ? value : value == null ? "" : String(value),
    ]),
  ) as Draft;
}

const asNumber = (value: string) =>
  value.trim() === "" ? null : Number(value);

/**
 * Whether a form value matches the saved one. Compared by meaning, not text: "3.10" equals the
 * saved 3.1 and " Priya" equals "Priya" (the server trims), so autosave never loops.
 */
function same(key: Editable, a: string | boolean, b: string | boolean) {
  if (typeof a === "boolean" || typeof b === "boolean") return a === b;
  if (NUMBER_FIELDS.has(key)) return asNumber(a) === asNumber(b);
  return a.trim() === b.trim();
}

/**
 * The fields that changed, converted to the API's types. A cleared phone number is left out
 * (the page shows it's required), so the user's other changes still save.
 */
function changes(draft: Draft, saved: Draft): ProfileUpdate {
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(draft) as Editable[]) {
    const value = draft[key];
    if (same(key, value, saved[key])) continue;
    if (key === "phone" && String(value).trim() === "") continue;
    if (typeof value === "boolean") out[key] = value;
    else if (NUMBER_FIELDS.has(key))
      out[key] = asNumber(value) ?? (key === "lettersCount" ? 0 : null);
    else if (NULLABLE_TEXT.has(key)) out[key] = value === "" ? null : value;
    else out[key] = value;
  }
  return out as ProfileUpdate;
}

/** A copy of `values` without the given keys. */
function withoutKeys<T extends object>(values: T, keys: string[]): T {
  return Object.fromEntries(
    Object.entries(values).filter(([key]) => !keys.includes(key)),
  ) as T;
}

/** Sections of the page, in order, with the readiness step each one feeds. */
const SECTIONS = [
  { id: "personal", title: "Personal details", icon: UserRound, step: null },
  {
    id: "accounts",
    title: "DENTPIN and CAAPID",
    icon: IdCard,
    step: "accounts",
  },
  { id: "exams", title: "Board exams", icon: GraduationCap, step: "board" },
  { id: "toefl", title: "TOEFL", icon: Languages, step: "toefl" },
  {
    id: "credential",
    title: "Credential evaluation",
    icon: ScrollText,
    step: "credential",
  },
  { id: "documents", title: "Documents", icon: FileText, step: "documents" },
] as const;
type SectionId = (typeof SECTIONS)[number]["id"];

/** The "entered and checked in my CAAPID application" switch for each card. */
const CAAPID_CHECK: Partial<Record<SectionId, Editable>> = {
  exams: "caapidBoard",
  toefl: "caapidToefl",
  credential: "caapidCredential",
  documents: "caapidDocuments",
};

/** Whether a section's details are filled in (before the CAAPID check). */
function sectionFilled(id: SectionId, d: Draft): boolean {
  switch (id) {
    case "personal":
      return [
        "firstName",
        "lastName",
        "phone",
        "state",
        "timeZone",
        "gender",
      ].every((k) => String(d[k as Editable]).trim() !== "");
    case "accounts":
      return d.dentpinObtained === true && d.caapidAccountCreated === true;
    case "exams":
      return d.inbdeStatus === "done" || d.nbdePassed === true;
    case "toefl":
      return (
        d.toeflStatus === "done" &&
        (d.toeflIbtScore !== "" || d.toeflBandScore !== "")
      );
    case "credential":
      return (
        (d.eceStatus === "completed" && d.eceGpa !== "") ||
        (d.wesStatus === "completed" && d.wesGpa !== "")
      );
    case "documents":
      return (
        d.resumeStatus === "reviewed" &&
        d.sopStatus === "reviewed" &&
        Number(d.lettersCount) >= 3
      );
  }
}

/** Complete (✓ in the section tabs): filled in and, where it applies, checked in CAAPID. */
function sectionComplete(id: SectionId, d: Draft): boolean {
  const check = CAAPID_CHECK[id];
  return sectionFilled(id, d) && (!check || d[check] === true);
}

/**
 * The Profile page ("details": personal details only) and the Preparation page ("preparation":
 * exams, TOEFL, credential evaluation, documents and readiness). Every change saves itself shortly
 * after the user stops typing, and the readiness status (calculated by the server from the saved
 * profile) updates straight away.
 */
export function ProfileEditor({
  view = "details",
}: {
  view?: "details" | "preparation";
}) {
  const preparation = view === "preparation";
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [showSteps, setShowSteps] = useState(false);
  /**
   * The phone as its two boxes (country code, number). A valid number goes into the draft and
   * saves; while it isn't valid, the saved number stays and the boxes say what's wrong.
   */
  const [phoneParts, setPhoneParts] = useState({ country: "", number: "" });
  const [phoneEdited, setPhoneEdited] = useState(false);
  /**
   * Values the server refused (e.g. an invalid phone number). They are left out of the next
   * save, so the user's other changes still save, until the user edits that field again.
   */
  const [refused, setRefused] = useState<Partial<ProfileUpdate>>({});
  /** The change set that last failed, so it isn't retried until the user edits again. */
  const failedKey = useRef<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    api<Loaded>("/api/profile", { signal: controller.signal })
      .then((data) => {
        setLoaded(data);
        setDraft(toDraft(data.profile));
        setPhoneParts(splitPhone(data.profile.phone));
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setLoadError(true);
      });
    return () => controller.abort();
  }, []);

  const saved = useMemo(
    () => (loaded ? toDraft(loaded.profile) : null),
    [loaded],
  );
  const changed = draft && saved ? changes(draft, saved) : {};
  const pending = Object.fromEntries(
    Object.entries(changed).filter(
      ([key, value]) => refused[key as Editable] !== value,
    ),
  );
  const dirty = Object.keys(pending).length > 0;
  const hasRefused = Object.keys(changed).length > Object.keys(pending).length;
  const pendingKey = JSON.stringify(pending);

  // Autosave. Only one save runs at a time; edits made meanwhile are saved right after.
  useEffect(() => {
    if (!dirty || saveState === "saving" || pendingKey === failedKey.current)
      return;
    const timer = setTimeout(async () => {
      setSaveState("saving");
      const sent = JSON.parse(pendingKey) as ProfileUpdate;
      try {
        const data = await api<Loaded>("/api/profile", {
          method: "PATCH",
          body: sent,
        });
        failedKey.current = null;
        setLoaded(data);
        announceReadiness(data.readiness.percent);
        setErrors((e) => withoutKeys(e, Object.keys(sent)));
        setSaveState("saved");
      } catch (error) {
        failedKey.current = pendingKey;
        if (error instanceof ApiError && error.fieldErrors) {
          const invalid = error.fieldErrors;
          setErrors((e) => ({ ...e, ...invalid }));
          setRefused((r) => ({
            ...r,
            ...Object.fromEntries(
              Object.entries(sent).filter(([key]) => invalid[key]),
            ),
          }));
          setSaveState("invalid");
        } else {
          console.error(error);
          setSaveState("error");
        }
      }
    }, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [dirty, pendingKey, saveState]);

  // Leaving the page: save what is still waiting (keepalive lets the request finish), and ask
  // before closing the tab while a save is in progress.
  const latest = useRef({ dirty, pendingKey });
  useEffect(() => {
    latest.current = { dirty, pendingKey };
  });
  useEffect(
    () => () => {
      const { dirty: unsaved, pendingKey: key } = latest.current;
      if (unsaved && key !== failedKey.current) {
        void fetch("/api/profile", {
          method: "PATCH",
          keepalive: true,
          headers: { "Content-Type": "application/json" },
          body: key,
        });
      }
    },
    [],
  );
  useEffect(() => {
    if (!dirty && !hasRefused && saveState !== "saving") return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, hasRefused, saveState]);

  if (loadError) {
    return <LoadError what="your profile" />;
  }
  if (!loaded || !draft) return <ProfileSkeleton />;

  function set(key: Editable, value: string | boolean) {
    setDraft((d) => {
      if (!d) return d;
      const next = { ...d, [key]: value };
      // Scores only count once the TOEFL is taken, a GPA once its evaluation is completed;
      // the server clears them otherwise, so the page does the same.
      if (key === "toeflStatus" && value !== "done") {
        next.toeflIbtScore = "";
        next.toeflBandScore = "";
      }
      if (key === "eceStatus" && value !== "completed") next.eceGpa = "";
      if (key === "wesStatus" && value !== "completed") next.wesGpa = "";
      return next;
    });
    setErrors((e) => ({ ...e, [key]: undefined }));
    setRefused((r) => withoutKeys(r, [key]));
    failedKey.current = null;
  }

  /** Puts a section's fields back to their starting values (saved by the autosave). */
  function clearFields(reset: Partial<Draft>) {
    const keys = Object.keys(reset) as Editable[];
    setDraft((d) => (d ? { ...d, ...reset } : d));
    setErrors((e) => withoutKeys(e, keys));
    setRefused((r) => withoutKeys(r, keys));
    failedKey.current = null;
  }

  const suggestedZone = (state: string) =>
    (STATE_TIME_ZONE as Record<string, string>)[state] ?? "";

  /** Choosing a state also fills in its time zone, unless the user picked a different one. */
  function chooseState(state: string) {
    const current = text("timeZone");
    set("state", state);
    if (!current || current === suggestedZone(text("state"))) {
      set("timeZone", suggestedZone(state));
    }
  }

  function changePhone(country: string, number: string) {
    setPhoneParts({ country, number });
    setPhoneEdited(true);
    // A message from the server (e.g. "already used") is about the number before this edit.
    setErrors((e) => ({ ...e, phone: undefined }));
    const international = internationalPhone(country, number);
    if (international) set("phone", international);
  }

  function retry() {
    failedKey.current = null;
    setSaveState("idle");
  }

  const field = (key: Editable) => ({
    id: `profile-${key}`,
    name: key,
    errors: errors[key],
  });
  const text = (key: Editable) => draft[key] as string;
  const checked = (key: Editable) => draft[key] as boolean;
  const { readiness, profile } = loaded;
  const fullName = [text("firstName"), text("lastName")]
    .filter((s) => s.trim())
    .join(" ");
  const nextKey = readiness.steps.find((s) => s.state !== "done")?.key;
  const nextSection =
    nextKey === "caapid"
      ? SECTIONS.find((s) => {
          const check = CAAPID_CHECK[s.id];
          return check && draft[check] !== true;
        })
      : SECTIONS.find((s) => s.step === nextKey);
  const phoneIssue = phoneEdited
    ? phoneProblem(phoneParts.country, phoneParts.number)
    : null;
  // What the header shows. Unsaved edits count as "saving" (autosave is on its way) unless the
  // last attempt failed; with nothing left to save, only a refused
  // value or a phone number that isn't valid yet still needs the user.
  const status: SaveState = dirty
    ? saveState === "invalid" || saveState === "error"
      ? saveState
      : "saving"
    : saveState === "saving"
      ? "saving"
      : hasRefused || phoneIssue
        ? "invalid"
        : "saved";

  return (
    <div className="space-y-5">
      {/* Profile header */}
      <header className="border-ink-100 shadow-soft flex flex-wrap items-center gap-5 overflow-hidden rounded-2xl border bg-white bg-[radial-gradient(ellipse_at_right,#dff1fc,transparent_55%)] p-5 sm:p-6">
        <span
          aria-hidden="true"
          className="from-aqua-500 to-aqua-700 flex size-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xl font-semibold text-white shadow-sm"
        >
          {initials(fullName || profile.email)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-aqua-700 text-xs font-bold tracking-[0.14em] uppercase">
            {preparation ? "My Requirements" : "Your profile"}
          </p>
          <h1 className="font-display text-ink-950 mt-0.5 truncate text-2xl font-semibold tracking-tight sm:text-3xl">
            {fullName || "Add your name"}
          </h1>
          <p className="text-ink-600 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Mail aria-hidden="true" className="size-4 shrink-0" />
              <span className="min-w-0 [overflow-wrap:anywhere]">
                {profile.email}
              </span>
            </span>
            {text("state") && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin aria-hidden="true" className="size-4" />
                {text("state")}
              </span>
            )}
          </p>
        </div>
        <SaveStatus status={status} onRetry={retry} />
        <ProfileArt className="-my-3 hidden w-40 md:block" />
      </header>

      <div
        className={
          preparation
            ? "grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start"
            : "grid gap-5"
        }
      >
        {/* Readiness: right column on wide screens, right under the header on phones */}
        {preparation && (
          <aside
            aria-labelledby="readiness-heading"
            className="border-ink-100 shadow-soft overflow-hidden rounded-2xl border bg-white lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1"
          >
            <div className="from-aqua-50 to-aqua-100 text-ink-950 bg-gradient-to-br p-5">
              <div className="flex items-center gap-4">
                <ReadinessRing percent={readiness.percent} size={92} />
                <div className="min-w-0">
                  <h2 id="readiness-heading" className="text-lg font-semibold">
                    My Requirements
                  </h2>
                  <p className="text-ink-600 mt-1 text-sm leading-snug">
                    {readiness.nextStep ? (
                      <>
                        Next:{" "}
                        <span className="text-ink-950 font-semibold">
                          {readiness.nextStep}
                        </span>
                      </>
                    ) : (
                      <span className="text-ink-950 inline-flex items-center gap-1 font-semibold">
                        <CheckCircle2
                          aria-hidden="true"
                          className="text-aqua-700 size-4"
                        />
                        Requirements complete
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <FreeReadinessNote steps={readiness.steps} className="mt-4" />
              {nextSection && (
                <a
                  href={`#${nextSection.id}`}
                  className="bg-aqua-700 hover:bg-ink-900 mt-4 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white transition-colors"
                >
                  Go to {nextSection.title}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </a>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowSteps((v) => !v)}
              aria-expanded={showSteps}
              aria-controls="readiness-steps"
              className="text-ink-900 border-ink-100 flex min-h-11 w-full items-center justify-between border-b px-5 text-sm font-semibold lg:hidden"
            >
              {showSteps ? "Hide steps" : "Show steps"}
              <ChevronDown
                aria-hidden="true"
                className={`size-4 transition-transform ${showSteps ? "rotate-180" : ""}`}
              />
            </button>
            <div
              id="readiness-steps"
              className={`p-3 lg:block ${showSteps ? "block" : "hidden"}`}
            >
              <ReadinessSteps steps={readiness.steps} />
            </div>
            <p className="border-ink-100 text-ink-600 border-t px-5 py-4 text-[13px] leading-relaxed">
              Based on what you&apos;ve entered: the steps you&apos;ve
              completed, not your chance of admission. These steps don&apos;t
              depend on a school; open any{" "}
              <Link
                href="/schools"
                className="text-aqua-700 py-1.5 font-semibold underline underline-offset-2"
              >
                school
              </Link>{" "}
              to see your status for it, checked against its own requirements.
            </p>
          </aside>
        )}

        <form
          onSubmit={(e) => e.preventDefault()}
          noValidate
          aria-label={preparation ? "My Requirements" : "Your profile"}
          className="min-w-0 space-y-5 lg:col-start-1 lg:row-start-1"
        >
          {/* Section tabs. Wide screens: they wrap onto a second line, so none is cut off.
              Phones: one row that swipes sideways, fading at the right edge to show there's
              more (QA UI/UX and responsiveness reports, Dec 2026). */}
          {preparation && (
            <nav
              aria-label="My Requirements sections"
              className="bg-enamel/90 sticky top-0 z-10 -mx-1 snap-x overflow-x-auto px-1 py-1 backdrop-blur [mask-image:linear-gradient(to_right,black_85%,transparent)] lg:overflow-visible lg:[mask-image:none]"
            >
              <ul className="flex gap-2 pr-8 lg:flex-wrap lg:pr-0">
                {SECTIONS.filter((s) => s.id !== "personal").map((section) => {
                  const complete = sectionComplete(section.id, draft);
                  return (
                    <li key={section.id} className="shrink-0 snap-start">
                      <a
                        href={`#${section.id}`}
                        className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold whitespace-nowrap shadow-[0_6px_16px_-12px_rgb(11_53_80/0.5)] transition-colors ${
                          complete
                            ? // Done: filled dark blue with white text, so done and to-do
                              // sections stand apart at a glance (QA bug 5).
                              "border-aqua-700 bg-aqua-700 hover:bg-aqua-800 hover:border-aqua-800 text-white"
                            : "border-ink-200 text-ink-700 hover:border-ink-900 bg-white"
                        }`}
                      >
                        <section.icon aria-hidden="true" className="size-4" />
                        {section.title}
                        {complete && (
                          <Check
                            aria-hidden="true"
                            className="size-3.5"
                            strokeWidth={3}
                          />
                        )}
                        <span className="sr-only">
                          {complete ? " (complete)" : " (to do)"}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}

          {!preparation && (
            <>
              <Section
                id="personal"
                draft={draft}
                description="How schools and mentors can reach you."
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextInput
                    {...field("firstName")}
                    label="First name"
                    autoComplete="given-name"
                    value={text("firstName")}
                    onChange={(v) => set("firstName", v)}
                  />
                  <TextInput
                    {...field("lastName")}
                    label="Last name"
                    autoComplete="family-name"
                    value={text("lastName")}
                    onChange={(v) => set("lastName", v)}
                  />
                  <TextInput
                    id="profile-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    label="Email"
                    value={profile.email}
                    readOnly
                    hint="Your sign-in email can't be changed here."
                  />
                  <PhoneFields
                    id="profile-phone"
                    look="profile"
                    label="Phone"
                    required
                    country={phoneParts.country}
                    number={phoneParts.number}
                    onCountryChange={(c) => changePhone(c, phoneParts.number)}
                    onNumberChange={(n) => changePhone(phoneParts.country, n)}
                    error={
                      errors.phone
                        ? { field: "phone", message: errors.phone[0] }
                        : phoneIssue
                    }
                    hint="Required, so schools and mentors can reach you. Choose the country code, then type your mobile number."
                  />
                  <Select
                    {...field("state")}
                    label="State of residence"
                    value={text("state")}
                    onChange={chooseState}
                    options={STATE_OPTIONS.map((s) => [s, s])}
                    placeholder="Choose a state"
                  />
                  <Select
                    {...field("timeZone")}
                    label="Time zone"
                    value={text("timeZone")}
                    onChange={(v) => set("timeZone", v)}
                    options={Object.entries(TIME_ZONE_LABELS)}
                    placeholder="Choose a time zone"
                    hint={
                      text("timeZone") &&
                      text("timeZone") === suggestedZone(text("state"))
                        ? "Suggested from your state; change it if you need to."
                        : "Interviews and deadlines are in each school's local time."
                    }
                  />
                  <Select
                    {...field("gender")}
                    label="Gender"
                    value={text("gender")}
                    onChange={(v) => set("gender", v)}
                    options={Object.entries(GENDER_LABELS)}
                    placeholder="Choose an option"
                  />
                </div>
              </Section>
              <PreparationLink percent={readiness.percent} />
            </>
          )}

          {preparation && (
            <>
              <Section
                id="accounts"
                draft={draft}
                description="Do these first: you need a DENTPIN to book the iNBDE and to start your CAAPID application. We only ask whether you have them, never for the numbers."
              >
                <div className="divide-ink-100 divide-y">
                  <div>
                    <Switch
                      {...field("dentpinObtained")}
                      label="I have my DENTPIN"
                      description="Your ID from the American Dental Association. If you have ever registered for a U.S. dental exam, you already have one: don't register again."
                      checked={checked("dentpinObtained")}
                      onChange={(v) => set("dentpinObtained", v)}
                    />
                    <OfficialSiteLink
                      href={DENTPIN_URL}
                      done={checked("dentpinObtained")}
                      label={
                        checked("dentpinObtained")
                          ? "Manage my DENTPIN"
                          : "Create my DENTPIN"
                      }
                    />
                  </div>
                  <div>
                    <Switch
                      {...field("caapidAccountCreated")}
                      label="I've created my CAAPID account"
                      description="The ADEA application service most advanced standing programs use. You'll need your DENTPIN to start."
                      checked={checked("caapidAccountCreated")}
                      onChange={(v) => set("caapidAccountCreated", v)}
                    />
                    <OfficialSiteLink
                      href={CAAPID_URL}
                      done={checked("caapidAccountCreated")}
                      label={
                        checked("caapidAccountCreated")
                          ? "Open CAAPID"
                          : "Create my CAAPID account"
                      }
                    />
                  </div>
                </div>
              </Section>

              <Section
                id="exams"
                draft={draft}
                description="Most schools ask for the iNBDE; a few still accept the NBDE Part I and II, and one requires the DAT."
              >
                <Segmented
                  {...field("inbdeStatus")}
                  label="iNBDE"
                  value={text("inbdeStatus")}
                  onChange={(v) => set("inbdeStatus", v)}
                  options={[
                    ["not_started", "Not started"],
                    ["preparing", "Preparing"],
                    ["scheduled", "Scheduled"],
                    ["done", "Passed"],
                  ]}
                />
                <div className="divide-ink-100 border-ink-100 mt-5 divide-y border-t">
                  <Switch
                    {...field("nbdePassed")}
                    label="I passed the NBDE Part I and II"
                    description="Accepted instead of the iNBDE by many schools."
                    checked={checked("nbdePassed")}
                    onChange={(v) => set("nbdePassed", v)}
                  />
                  <Switch
                    {...field("datPassed")}
                    label="I passed the DAT"
                    description="Only needed for the few schools that require it."
                    checked={checked("datPassed")}
                    onChange={(v) => set("datPassed", v)}
                  />
                </div>
                <CaapidCheck
                  {...field("caapidBoard")}
                  checked={checked("caapidBoard")}
                  onChange={(v) => set("caapidBoard", v)}
                />
              </Section>

              <Section
                id="toefl"
                draft={draft}
                onClear={clearFields}
                description="Add the score you have: the iBT total (0-120) or the new 1-6 band score. Each school's minimum is checked on its page."
              >
                <Segmented
                  {...field("toeflStatus")}
                  label="TOEFL status"
                  value={text("toeflStatus")}
                  onChange={(v) => set("toeflStatus", v)}
                  options={[
                    ["not_started", "Not started"],
                    ["preparing", "Preparing"],
                    ["scheduled", "Scheduled"],
                    ["done", "Taken"],
                  ]}
                />
                {text("toeflStatus") === "done" ? (
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <TextInput
                      {...field("toeflIbtScore")}
                      label="iBT total"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={120}
                      placeholder="e.g. 95"
                      value={text("toeflIbtScore")}
                      onChange={(v) => set("toeflIbtScore", v)}
                    />
                    <TextInput
                      {...field("toeflBandScore")}
                      label="Band score (new scale)"
                      type="number"
                      inputMode="decimal"
                      min={1}
                      max={6}
                      step={0.5}
                      placeholder="e.g. 4.5"
                      value={text("toeflBandScore")}
                      onChange={(v) => set("toeflBandScore", v)}
                    />
                  </div>
                ) : (
                  <p className="text-ink-600 mt-4 text-sm">
                    Your score fields appear once you&apos;ve taken the test.
                  </p>
                )}
                <CaapidCheck
                  {...field("caapidToefl")}
                  checked={checked("caapidToefl")}
                  onChange={(v) => set("caapidToefl", v)}
                />
              </Section>

              <Section
                id="credential"
                draft={draft}
                onClear={clearFields}
                description="Track each evaluation separately: some schools accept ECE only, others WES or either. Each gives a U.S. GPA."
              >
                <div className="grid gap-4 md:grid-cols-2">
                  {(
                    [
                      ["ece", "ECE", "Educational Credential Evaluators"],
                      ["wes", "WES", "World Education Services"],
                    ] as const
                  ).map(([prefix, name, full]) => {
                    const statusKey = `${prefix}Status` as Editable;
                    const gpaKey = `${prefix}Gpa` as Editable;
                    return (
                      <div
                        key={prefix}
                        className="border-ink-100 bg-enamel/50 rounded-xl border p-4"
                      >
                        <p className="text-ink-950 font-semibold">
                          {name}
                          <span className="text-ink-600 ml-1.5 text-xs font-normal">
                            {full}
                          </span>
                        </p>
                        <div className="mt-3">
                          <Segmented
                            {...field(statusKey)}
                            label={`${name} status`}
                            value={text(statusKey)}
                            onChange={(v) => set(statusKey, v)}
                            options={Object.entries(EVALUATION_STATUS_LABELS)}
                          />
                        </div>
                        {text(statusKey) === "completed" && (
                          <div className="mt-4 max-w-40">
                            <TextInput
                              {...field(gpaKey)}
                              label={`${name} U.S. GPA`}
                              type="number"
                              inputMode="decimal"
                              min={0}
                              max={4}
                              step={0.01}
                              placeholder="e.g. 3.2"
                              value={text(gpaKey)}
                              onChange={(v) => set(gpaKey, v)}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <CaapidCheck
                  {...field("caapidCredential")}
                  checked={checked("caapidCredential")}
                  onChange={(v) => set("caapidCredential", v)}
                />
              </Section>

              <Section
                id="documents"
                draft={draft}
                onClear={clearFields}
                description="Track your resume, statement of purpose and letters of recommendation. You upload them in CAAPID."
              >
                <div className="space-y-5">
                  <Segmented
                    {...field("resumeStatus")}
                    label="Resume / CV"
                    value={text("resumeStatus")}
                    onChange={(v) => set("resumeStatus", v)}
                    options={Object.entries(DOCUMENT_STATUS_LABELS)}
                  />
                  <Segmented
                    {...field("sopStatus")}
                    label="Statement of purpose"
                    value={text("sopStatus")}
                    onChange={(v) => set("sopStatus", v)}
                    options={Object.entries(DOCUMENT_STATUS_LABELS)}
                  />
                  <Stepper
                    {...field("lettersCount")}
                    label="Letters received"
                    description="Most schools ask for 3."
                    value={Number(text("lettersCount")) || 0}
                    min={0}
                    max={10}
                    onChange={(v) => set("lettersCount", String(v))}
                  />
                </div>
                <CaapidCheck
                  {...field("caapidDocuments")}
                  checked={checked("caapidDocuments")}
                  onChange={(v) => set("caapidDocuments", v)}
                />
              </Section>
            </>
          )}
        </form>
        {/* Outside the profile form: it has a form of its own. */}
        {!preparation && <EmailChoice />}
        {!preparation && <YourData />}
      </div>
    </div>
  );
}

/** On the Profile page: the readiness so far and the way to the Preparation page. */
function PreparationLink({ percent }: { percent: number }) {
  return (
    <Link
      href="/preparation"
      className="border-ink-100 shadow-soft hover:border-aqua-300 flex items-center gap-4 rounded-2xl border bg-white p-5 transition-colors sm:p-6"
    >
      <ReadinessRing percent={percent} size={64} />
      <span className="min-w-0 flex-1">
        <span className="text-ink-950 block font-semibold">
          Exams, scores and documents
        </span>
        <span className="text-ink-600 mt-0.5 block text-sm">
          Your board exams, TOEFL, credential evaluation and documents are on
          the My Requirements page, with your readiness.
        </span>
      </span>
      <ArrowRight
        aria-hidden="true"
        className="text-aqua-700 size-5 shrink-0"
      />
    </Link>
  );
}

/** "Saving…" / "All changes saved" / a problem with a way to retry. */
function SaveStatus({
  status,
  onRetry,
}: {
  status: SaveState;
  onRetry: () => void;
}) {
  return (
    <p aria-live="polite" className="w-full text-sm sm:w-auto">
      {status === "saving" ? (
        <span className="text-ink-600 inline-flex items-center gap-1.5">
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          Saving…
        </span>
      ) : status === "invalid" ? (
        <span className="text-coral-700 inline-flex items-center gap-1.5 font-semibold">
          <CircleAlert aria-hidden="true" className="size-4" />
          Fix the highlighted field to save it
        </span>
      ) : status === "error" ? (
        <span className="text-coral-700 inline-flex items-center gap-1.5 font-semibold">
          <CircleAlert aria-hidden="true" className="size-4" />
          Couldn&apos;t save.
          <button
            type="button"
            onClick={onRetry}
            className="underline underline-offset-2"
          >
            Try again
          </button>
        </span>
      ) : (
        <span className="text-aqua-700 inline-flex items-center gap-1.5 font-semibold">
          <CloudCheck aria-hidden="true" className="size-4" />
          All changes saved
        </span>
      )}
    </p>
  );
}

function Section({
  id,
  draft,
  description,
  onClear,
  children,
}: {
  id: SectionId;
  draft: Draft;
  description?: string;
  /** Paid sections: lets Free clear what was entered while on a paid plan. */
  onClear?: (reset: Partial<Draft>) => void;
  children: ReactNode;
}) {
  const section = SECTIONS.find((s) => s.id === id)!;
  const Icon: LucideIcon = section.icon;
  // The Free plan shows these sections blurred, as a sample (the server refuses changes too).
  const locked = useFreeLimits() && PAID_SECTIONS.has(id);
  const complete = !locked && sectionComplete(id, draft);
  // Entered while on a paid plan: Free can't change it, but can clear it (QA Super Admin SP-03).
  const reset = PAID_FIELD_RESET[id as PaidSectionId] as
    Partial<Draft> | undefined;
  const filled =
    reset &&
    (Object.entries(reset) as [Editable, string | boolean][]).some(
      ([key, value]) => !same(key, draft[key], value),
    );
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="border-ink-100 shadow-soft scroll-mt-16 rounded-2xl border bg-white p-5 sm:p-6"
    >
      <div className="mb-5 flex items-start gap-3">
        <span className="bg-aqua-50 text-aqua-700 flex size-10 shrink-0 items-center justify-center rounded-xl">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id={`${id}-title`}
            className="text-ink-950 flex items-center gap-1.5 text-lg font-semibold tracking-tight"
          >
            {section.title}
            {locked && <LockedTag />}
            {complete && (
              <Check
                aria-label="Complete"
                className="text-aqua-600 size-4 sm:hidden"
                strokeWidth={3}
              />
            )}
          </h2>
          {description && (
            <p className="text-ink-600 mt-0.5 text-sm leading-relaxed">
              {description}
            </p>
          )}
        </div>
        {complete && (
          <span className="bg-aqua-50 text-aqua-700 hidden shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold sm:inline-flex">
            <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
            Complete
          </span>
        )}
      </div>
      {locked ? (
        <div className="relative">
          <div
            inert
            aria-hidden="true"
            className="pointer-events-none blur-[3px] select-none"
          >
            {children}
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-xl bg-white/60 p-4 text-center">
            <p className="text-ink-900 max-w-sm text-sm font-medium">
              This section is in the paid plans. Upgrade to track it here.
            </p>
            <UpgradeLink />
            {filled && onClear && reset && (
              <>
                <p className="text-ink-700 max-w-sm text-xs">
                  You filled this in on a paid plan. It stays as it is, or you
                  can clear it.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Clear your ${section.title} details? They go back to "Not started".`,
                      )
                    )
                      onClear(reset);
                  }}
                  className="text-ink-700 hover:text-ink-950 min-h-11 text-sm font-semibold underline underline-offset-2"
                >
                  Clear what I entered
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        children
      )}
    </section>
  );
}

/** Sections only paid plans can fill in (the server's PAID_PROFILE_FIELDS). */
const PAID_SECTIONS = new Set<SectionId>(["toefl", "credential", "documents"]);
type PaidSectionId = "toefl" | "credential" | "documents";

/** Each paid section's fields at their starting values: what "Clear" puts back. */
const PAID_FIELD_RESET: Record<PaidSectionId, Partial<Draft>> = {
  toefl: {
    toeflStatus: "not_started",
    toeflIbtScore: "",
    toeflBandScore: "",
    caapidToefl: false,
  },
  credential: {
    eceStatus: "not_started",
    eceGpa: "",
    wesStatus: "not_started",
    wesGpa: "",
    caapidCredential: false,
  },
  documents: {
    resumeStatus: "not_started",
    sopStatus: "not_started",
    lettersCount: "0",
    caapidDocuments: false,
  },
};

const inputClass =
  "text-ink-900 placeholder:text-ink-300 focus:border-aqua-600 focus:ring-aqua-100 block min-h-11 w-full rounded-xl border px-3.5 text-[15px] outline-none focus:ring-4";

function Errors({ id, errors }: { id: string; errors?: string[] }) {
  return (
    <>
      {errors?.map((message) => (
        <p
          key={message}
          id={`${id}-error`}
          className="text-coral-700 mt-1.5 text-[13px] font-medium"
        >
          {message}
        </p>
      ))}
    </>
  );
}

function TextInput({
  id,
  name,
  label,
  errors,
  hint,
  value,
  onChange,
  readOnly,
  required,
  ...rest
}: {
  id: string;
  name: string;
  label: string;
  errors?: string[];
  hint?: string;
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  required?: boolean;
} & Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "value" | "id" | "name"
>) {
  const invalid = Boolean(errors?.length);
  return (
    <div>
      <label
        htmlFor={id}
        className="text-ink-900 mb-1.5 block text-sm font-semibold"
      >
        {label}
        {required && (
          <span className="text-coral-700" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      <input
        id={id}
        name={name}
        value={value}
        readOnly={readOnly}
        required={required}
        onChange={(e) => onChange?.(e.target.value)}
        aria-invalid={invalid || undefined}
        aria-describedby={
          invalid ? `${id}-error` : hint ? `${id}-hint` : undefined
        }
        className={`${inputClass} ${invalid ? "border-coral-500" : "border-ink-200"} ${readOnly ? "bg-sand text-ink-600" : "bg-white"}`}
        {...rest}
      />
      {hint && !invalid && (
        <p id={`${id}-hint`} className="text-ink-600 mt-1 text-xs">
          {hint}
        </p>
      )}
      <Errors id={id} errors={errors} />
    </div>
  );
}

function Select({
  id,
  name,
  label,
  errors,
  value,
  onChange,
  options,
  placeholder,
  hint,
}: {
  id: string;
  name: string;
  label: string;
  errors?: string[];
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
  placeholder?: string;
  hint?: string;
}) {
  const invalid = Boolean(errors?.length);
  return (
    <div>
      <label
        htmlFor={id}
        className="text-ink-900 mb-1.5 block text-sm font-semibold"
      >
        {label}
      </label>
      <select
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid || undefined}
        aria-describedby={
          invalid ? `${id}-error` : hint ? `${id}-hint` : undefined
        }
        className={`${inputClass} bg-white ${invalid ? "border-coral-500" : "border-ink-200"}`}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
      {hint && !invalid && (
        <p id={`${id}-hint`} className="text-ink-600 mt-1 text-xs">
          {hint}
        </p>
      )}
      <Errors id={id} errors={errors} />
    </div>
  );
}

/** One-click choice: radio buttons shown as a row of pills (keyboard: Tab, then arrow keys). */
function Segmented({
  id,
  name,
  label,
  errors,
  value,
  onChange,
  options,
}: {
  id: string;
  name: string;
  label: string;
  errors?: string[];
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <fieldset aria-describedby={errors?.length ? `${id}-error` : undefined}>
      <legend className="text-ink-900 mb-2 text-sm font-semibold">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([optionValue, optionLabel]) => {
          const selected = value === optionValue;
          return (
            <label
              key={optionValue}
              className={`has-[:focus-visible]:ring-aqua-500 relative inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2 ${
                selected
                  ? "border-aqua-700 bg-aqua-700 text-white"
                  : "border-ink-200 text-ink-800 hover:border-ink-900 bg-white"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={optionValue}
                checked={selected}
                onChange={() => onChange(optionValue)}
                className="sr-only"
              />
              {selected && (
                <Check
                  aria-hidden="true"
                  className="size-3.5"
                  strokeWidth={3}
                />
              )}
              {optionLabel}
            </label>
          );
        })}
      </div>
      <Errors id={id} errors={errors} />
    </fieldset>
  );
}

/**
 * End of a card: "Entered and checked in my CAAPID application". Each card checked fills a
 * quarter of the CAAPID step of the readiness status.
 */
function CaapidCheck({
  id,
  name,
  checked,
  onChange,
}: {
  id: string;
  name: string;
  errors?: string[];
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div
      className={`mt-5 rounded-xl border px-4 transition-colors ${
        checked ? "border-aqua-300 bg-aqua-50" : "border-ink-100 bg-enamel/60"
      }`}
    >
      <Switch
        id={id}
        name={name}
        label="Entered and checked in my CAAPID application"
        description="Make sure what's in CAAPID matches this section."
        checked={checked}
        onChange={onChange}
      />
    </div>
  );
}

/** A yes/no setting shown as a switch. */
function Switch({
  id,
  name,
  label,
  description,
  checked,
  onChange,
}: {
  id: string;
  name: string;
  label: string;
  description?: string;
  errors?: string[];
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center justify-between gap-4 py-3.5"
    >
      <span>
        <span className="text-ink-900 block text-[15px] font-medium">
          {label}
        </span>
        {description && (
          <span className="text-ink-600 mt-0.5 block text-[13px]">
            {description}
          </span>
        )}
      </span>
      <span className="relative inline-flex shrink-0">
        <input
          id={id}
          name={name}
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className="bg-ink-300 peer-checked:bg-aqua-700 peer-focus-visible:ring-aqua-500 h-6 w-11 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2"
        />
        <span
          aria-hidden="true"
          className="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5"
        />
      </span>
    </label>
  );
}

/**
 * Under a switch: the official site where the user creates the account. A button until they say
 * they have it, then a plain link to go back to it.
 */
function OfficialSiteLink({
  href,
  label,
  done,
}: {
  href: string;
  label: string;
  done: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`text-aqua-700 mb-4 inline-flex items-center gap-1.5 text-sm font-semibold ${
        done
          ? "underline underline-offset-4"
          : "border-aqua-600 hover:bg-aqua-50 min-h-10 rounded-full border bg-white px-4 transition-colors"
      }`}
    >
      {label}
      <ExternalLink aria-hidden="true" className="size-4" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/** A small number with − and + buttons (letters of recommendation). */
function Stepper({
  id,
  name,
  label,
  description,
  errors,
  value,
  min,
  max,
  onChange,
}: {
  id: string;
  name: string;
  label: string;
  description?: string;
  errors?: string[];
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const button =
    "border-ink-200 text-ink-900 hover:border-ink-900 flex size-10 items-center justify-center rounded-full border bg-white disabled:opacity-40";
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <label
            htmlFor={id}
            className="text-ink-900 block text-sm font-semibold"
          >
            {label}
          </label>
          {description && (
            <p className="text-ink-600 mt-0.5 text-[13px]">{description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="One fewer letter"
            onClick={() => onChange(Math.max(min, value - 1))}
            disabled={value <= min}
            className={button}
          >
            <Minus aria-hidden="true" className="size-4" />
          </button>
          <input
            id={id}
            name={name}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={value}
            onChange={(e) => onChange(Number(e.target.value) || 0)}
            className="border-ink-200 text-ink-950 focus:border-aqua-600 h-10 w-14 rounded-xl border bg-white text-center text-base font-semibold tabular-nums outline-none"
          />
          <button
            type="button"
            aria-label="One more letter"
            onClick={() => onChange(Math.min(max, value + 1))}
            disabled={value >= max}
            className={button}
          >
            <Plus aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
      <Errors id={id} errors={errors} />
    </div>
  );
}

function ProfileSkeleton() {
  return <PageSpinner label="Loading your profile…" className="min-h-96" />;
}
