/**
 * Details shown on the Privacy Policy (/privacy), Terms of Service (/terms) and About (/about)
 * pages.
 *
 * Values in [square brackets] are not decided yet. The two @example.com addresses are
 * temporary stand-ins (example.com never receives mail): replace them with the real
 * company addresses before launch. Fill them in here (and only here) once
 * the company is formed and a lawyer has reviewed both pages, then set `draft` to false.
 */
export const legal = {
  /** While true, both pages show a "draft under review" notice at the top. */
  draft: true,
  lastUpdated: "12 December 2026",
  /**
   * What changed in the current version, shown to applicants who agreed to an older one
   * ("We've updated our terms"). When you make an important change: update this list and
   * lastUpdated, and change TERMS_VERSION in backend/src/legal/terms.ts so they are asked.
   */
  termsChanges: [
    "Our full Terms of Service and Privacy Policy are now published.",
    "They explain what DentiVara is and is not, and that no admission is guaranteed.",
    "They list exactly what information we keep, why, who can see it and for how long.",
    "They explain how to download your data or delete your account at any time.",
  ],
  companyName: "DentiVara",
  /** Who runs DentiVara (the person or registered company), shown on the About page. */
  operator: "[owner or company name]",
  address: "[registered address]",
  privacyEmail: "privacy@example.com",
  supportEmail: "support@example.com",
  /** Where Supabase keeps the database (the project's region, e.g. "the United States"). */
  dataLocation: "[country or region]",
  /**
   * How long the activity log keeps entries before they are deleted automatically. Must match
   * ACTIVITY_RETENTION_MONTHS in backend/src/audit/privacy.ts.
   */
  activityLogRetention: "12 months",
  /**
   * Days between an applicant deleting their account and it being deleted for good (signing in
   * before then cancels it). Must match DELETION_GRACE_DAYS in backend/src/account/deletion.ts.
   */
  deletionGraceDays: 30,
  liabilityCap: "[amount, e.g. US$100]",
  governingState: "[state]",
  courts: "[county and state]",
} as const;
