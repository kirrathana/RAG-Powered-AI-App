export type Severity = "Critical" | "High" | "Medium" | "Low" | "Info";

export interface CodeIssue {
  id: string;
  title: string;
  severity: Severity;
  category: "bug" | "security" | "performance" | "maintainability" | "style";
  lineNumber?: number | string;
  explanation: string;
  recommendation: string;
  correctedSnippet?: string;
}

export interface ReviewMetrics {
  qualityScore: number; // 0 - 100
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  cleanChecksCount: number;
}

export interface ComplexityInfo {
  timeBefore?: string;
  timeAfter?: string;
  spaceBefore?: string;
  spaceAfter?: string;
  analysis?: string;
}

export interface CodeReviewResult {
  id: string;
  timestamp: number;
  language: string;
  code?: string;
  summary: string;
  metrics: ReviewMetrics;
  issues: CodeIssue[];
  securityNotes: string;
  performanceNotes: string;
  fullRefactoredCode?: string;
  improvements?: string[]; // What was fixed and why
  complexity?: ComplexityInfo;
  correctionRequired: boolean; // false when code is already clean and optimal
  rawMarkdown: string;
  modelUsed?: string;
}

export interface CodeReviewRequest {
  code: string;
  language: string;
  model?: string;
  focusArea?: "all" | "security" | "performance" | "bugs" | "clean_code";
}

export interface SupportedLanguage {
  id: string;
  name: string;
  extension: string;
}
