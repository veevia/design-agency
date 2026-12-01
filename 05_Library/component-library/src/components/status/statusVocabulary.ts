import type { BadgeProps } from "@fluentui/react-components";

/**
 * One semantic grammar for every status the library renders. Tones follow the
 * ClientSystem semantic colors: positive, watch (waits for you), error and neutral.
 * Components look labels up here instead of printing raw state keys.
 */
export type StatusTone = "success" | "warning" | "danger" | "neutral";

export type StatusDescriptor = {
  label: string;
  tone: StatusTone;
};

export const statusBadgeColor: Record<StatusTone, NonNullable<BadgeProps["color"]>> = {
  success: "success",
  warning: "warning",
  danger: "danger",
  neutral: "subtle",
};

export type EvidenceReadingState =
  | "clear"
  | "review"
  | "action"
  | "unknown"
  | "idle"
  | "missing";

export const evidenceStatus: Record<EvidenceReadingState, StatusDescriptor> = {
  clear: { label: "Clear", tone: "success" },
  review: { label: "Needs review", tone: "warning" },
  action: { label: "Needs action", tone: "danger" },
  unknown: { label: "Unknown", tone: "neutral" },
  idle: { label: "No activity", tone: "neutral" },
  missing: { label: "Missing", tone: "neutral" },
};

/**
 * One glyph per reading state, so shape carries the meaning before color: a
 * triangle waits for review and only an action carries "!". Idle cells show
 * no glyph. Every grid that uses these repeats them in its legend.
 */
export const evidenceGlyph: Record<EvidenceReadingState, string> = {
  clear: "✓",
  review: "▲",
  action: "!",
  unknown: "?",
  idle: "",
  missing: "—",
};

export type CaseStepState = "complete" | "current" | "upcoming";

export const caseStepStatus: Record<CaseStepState, StatusDescriptor> = {
  complete: { label: "Done", tone: "success" },
  current: { label: "In progress", tone: "warning" },
  upcoming: { label: "Not started", tone: "neutral" },
};

export type DecisionEntryState = "complete" | "pending" | "blocked" | "informational";

export const decisionEntryStatus: Record<DecisionEntryState, StatusDescriptor> = {
  complete: { label: "Done", tone: "success" },
  pending: { label: "Waiting", tone: "warning" },
  blocked: { label: "Blocked", tone: "danger" },
  informational: { label: "Note", tone: "neutral" },
};

export type InvitationState = "pending" | "accepted" | "declined" | "internal";

export const invitationStatus: Record<InvitationState, StatusDescriptor> = {
  pending: { label: "Waiting for answer", tone: "warning" },
  accepted: { label: "Shared", tone: "success" },
  declined: { label: "Declined", tone: "danger" },
  internal: { label: "Internal only", tone: "neutral" },
};

export type SourceReadiness = "ready" | "partial" | "missing";

export const sourceReadinessStatus: Record<SourceReadiness, StatusDescriptor> = {
  ready: { label: "Ready", tone: "success" },
  partial: { label: "Partial", tone: "warning" },
  missing: { label: "Missing", tone: "neutral" },
};

export type RuleState = "active" | "draft" | "deprecated";

export const ruleStatus: Record<RuleState, StatusDescriptor> = {
  active: { label: "Active", tone: "success" },
  draft: { label: "Draft", tone: "warning" },
  deprecated: { label: "Retired", tone: "neutral" },
};

export type ValidationState = "passed" | "failed" | "recorded";

export const validationStatus: Record<ValidationState, StatusDescriptor> = {
  passed: { label: "Passed", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  recorded: { label: "Recorded", tone: "neutral" },
};

export type ApprovalState = "allowed" | "requires-review" | "not-supported";

export const approvalStatus: Record<ApprovalState, StatusDescriptor> = {
  allowed: { label: "Allowed", tone: "success" },
  "requires-review": { label: "Needs human review", tone: "warning" },
  "not-supported": { label: "Not supported", tone: "neutral" },
};

export type SeverityLevel = "low" | "moderate" | "high" | "critical";

export const severityStatus: Record<SeverityLevel, StatusDescriptor> = {
  low: { label: "Low severity", tone: "neutral" },
  moderate: { label: "Moderate severity", tone: "warning" },
  high: { label: "High severity", tone: "danger" },
  critical: { label: "Critical severity", tone: "danger" },
};

export type ComparisonResult = "match" | "changed" | "qualified" | "missing";

export const comparisonStatus: Record<ComparisonResult, StatusDescriptor> = {
  match: { label: "Matches", tone: "success" },
  changed: { label: "Changed", tone: "warning" },
  qualified: { label: "Qualified", tone: "warning" },
  missing: { label: "Missing", tone: "neutral" },
};

/** How a claim is known: the workspace evidence grades plus data-origin flags. */
export type EvidenceProvenance = "observed" | "reported" | "assumed" | "simulated" | "ai-draft";

export const evidenceProvenanceStatus: Record<EvidenceProvenance, StatusDescriptor> = {
  observed: { label: "Observed", tone: "success" },
  reported: { label: "Reported", tone: "neutral" },
  assumed: { label: "Assumed", tone: "warning" },
  simulated: { label: "Simulated data", tone: "warning" },
  "ai-draft": { label: "AI draft", tone: "neutral" },
};

export type VerificationState = "unverified" | "verifying" | "verified";

export const verificationStatus: Record<VerificationState, StatusDescriptor> = {
  unverified: { label: "Not verified", tone: "neutral" },
  verifying: { label: "Verifying", tone: "warning" },
  verified: { label: "Verified", tone: "success" },
};

export type HumanReviewDecision = "pending" | "approved" | "changes-requested" | "blocked";

export const humanReviewStatus: Record<HumanReviewDecision, StatusDescriptor> = {
  pending: { label: "Waiting for your review", tone: "warning" },
  approved: { label: "Approved", tone: "success" },
  "changes-requested": { label: "Changes requested", tone: "warning" },
  blocked: { label: "Blocked", tone: "danger" },
};

export type StatusVocabulary = {
  id: string;
  title: string;
  /** The union type that names the values. */
  type: string;
  usedFor: string;
  values: Readonly<Record<string, StatusDescriptor>>;
};

/** Every shared status vocabulary, for documentation and audits. */
export const statusVocabularies: ReadonlyArray<StatusVocabulary> = [
  { id: "evidence", title: "Evidence reading", type: "EvidenceReadingState", usedFor: "A reading or signal compared against its limit.", values: evidenceStatus },
  { id: "provenance", title: "Evidence provenance", type: "EvidenceProvenance", usedFor: "Where a claim comes from.", values: evidenceProvenanceStatus },
  { id: "verification", title: "Verification", type: "VerificationState", usedFor: "Whether a claim has been checked against its source.", values: verificationStatus },
  { id: "severity", title: "Severity", type: "SeverityLevel", usedFor: "How serious a finding or risk is.", values: severityStatus },
  { id: "comparison", title: "Comparison", type: "ComparisonResult", usedFor: "How two versions of a value differ.", values: comparisonStatus },
  { id: "case-step", title: "Case step", type: "CaseStepState", usedFor: "Progress through the steps of a case.", values: caseStepStatus },
  { id: "decision-entry", title: "Decision entry", type: "DecisionEntryState", usedFor: "An entry in a decision log.", values: decisionEntryStatus },
  { id: "human-review", title: "Human review", type: "HumanReviewDecision", usedFor: "A person's decision on an agent's proposal.", values: humanReviewStatus },
  { id: "approval", title: "Approval", type: "ApprovalState", usedFor: "Whether an agent may act without a person.", values: approvalStatus },
  { id: "invitation", title: "Invitation", type: "InvitationState", usedFor: "Sharing a case with someone outside the team.", values: invitationStatus },
  { id: "source-readiness", title: "Source readiness", type: "SourceReadiness", usedFor: "Whether a data source can be used.", values: sourceReadinessStatus },
  { id: "rule", title: "Rule", type: "RuleState", usedFor: "The lifecycle of a validation rule.", values: ruleStatus },
  { id: "validation", title: "Validation", type: "ValidationState", usedFor: "The result of a validation run.", values: validationStatus },
];
