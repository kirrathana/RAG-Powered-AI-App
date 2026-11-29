import { CodeIssue, CodeReviewResult, Severity, ComplexityInfo } from "./types";

export function parseReviewMarkdown(
  rawMarkdown: string,
  code: string,
  language: string
): CodeReviewResult {
  const result: CodeReviewResult = {
    id: `review_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: Date.now(),
    language,
    code,
    summary: "",
    metrics: {
      qualityScore: 85,
      criticalCount: 0,
      highCount: 0,
      mediumCount: 0,
      lowCount: 0,
      cleanChecksCount: 0,
    },
    issues: [],
    securityNotes: "",
    performanceNotes: "",
    fullRefactoredCode: "",
    improvements: [],
    complexity: {},
    correctionRequired: false,
    rawMarkdown,
  };

  if (!rawMarkdown || rawMarkdown.trim() === "") {
    return result;
  }

  // 1. Extract Quality Score
  const scoreMatch = rawMarkdown.match(/\*\*Quality Score:\*\*\s*(\d{1,3})/i);
  if (scoreMatch && scoreMatch[1]) {
    const parsedScore = parseInt(scoreMatch[1], 10);
    if (!isNaN(parsedScore)) {
      result.metrics.qualityScore = Math.min(100, Math.max(0, parsedScore));
    }
  }

  // 2. Extract Correction Required flag
  const correctionMatch = rawMarkdown.match(/\*\*Correction Required:\*\*\s*(Yes|No)/i);
  if (correctionMatch) {
    result.correctionRequired = correctionMatch[1].toLowerCase() === "yes";
  }

  // 3. Extract Summary
  const summaryMatch = rawMarkdown.match(
    /\*\*Summary:\*\*\s*([\s\S]*?)(?=\n##|\n\*\*Rating|\n\*\*Correction|\n$)/i
  );
  if (summaryMatch && summaryMatch[1]) {
    result.summary = summaryMatch[1].trim();
  }

  // 4. Extract Refactored Code
  const refactoredBlockMatch = rawMarkdown.match(
    /## Full Refactored & Production-Ready Code[\s\S]*?```[\w-]*\n([\s\S]*?)```/i
  );
  if (refactoredBlockMatch && refactoredBlockMatch[1]) {
    result.fullRefactoredCode = refactoredBlockMatch[1].trim();
  }

  // 5. Extract Key Improvements & Remediation
  const improvementsMatch = rawMarkdown.match(
    /## Key Improvements & Remediation([\s\S]*?)(?=## Security|## Performance|## Full Refactored|$)/i
  );
  if (improvementsMatch && improvementsMatch[1]) {
    const lines = improvementsMatch[1].split("\n");
    const extracted: string[] = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        const item = trimmed.substring(2).trim();
        if (item && !item.toLowerCase().includes("no modifications required")) {
          extracted.push(item);
        }
      }
    }
    result.improvements = extracted;
  }

  // 6. Extract Security Section
  const securitySectionMatch = rawMarkdown.match(
    /## Security & Vulnerability Analysis([\s\S]*?)(?=## Performance|## Key Improvements|## Full Refactored|$)/i
  );
  if (securitySectionMatch && securitySectionMatch[1]) {
    result.securityNotes = securitySectionMatch[1].trim();
  }

  // 7. Extract Performance Section & Complexity
  const performanceSectionMatch = rawMarkdown.match(
    /## Performance & Algorithmic Complexity([\s\S]*?)(?=## Key Improvements|## Full Refactored|$)/i
  );
  if (performanceSectionMatch && performanceSectionMatch[1]) {
    const perfText = performanceSectionMatch[1].trim();
    result.performanceNotes = perfText;

    const complexity: ComplexityInfo = {};
    const timeMatch = perfText.match(/\*\*Time Complexity(?:\s*\([^)]*\))?:\*\*\s*([^\n]+)/i);
    if (timeMatch && timeMatch[1]) {
      const parts = timeMatch[1].split(/->|→|to/i);
      if (parts.length > 1) {
        complexity.timeBefore = parts[0].trim();
        complexity.timeAfter = parts[1].trim();
      } else {
        complexity.timeBefore = timeMatch[1].trim();
        complexity.timeAfter = timeMatch[1].trim();
      }
    }

    const spaceMatch = perfText.match(/\*\*Space Complexity(?:\s*\([^)]*\))?:\*\*\s*([^\n]+)/i);
    if (spaceMatch && spaceMatch[1]) {
      const parts = spaceMatch[1].split(/->|→|to/i);
      if (parts.length > 1) {
        complexity.spaceBefore = parts[0].trim();
        complexity.spaceAfter = parts[1].trim();
      } else {
        complexity.spaceBefore = spaceMatch[1].trim();
        complexity.spaceAfter = spaceMatch[1].trim();
      }
    }

    const analysisMatch = perfText.match(/\*\*Complexity Analysis:\*\*\s*([^\n]+)/i);
    if (analysisMatch && analysisMatch[1]) {
      complexity.analysis = analysisMatch[1].trim();
    }

    result.complexity = complexity;
  }

  // 8. Extract Individual Issues
  // Note: If the text explicitly says "No genuine issues detected" or "No critical issues detected", we treat it as 0 issues.
  const isExplicitlyClean = 
    rawMarkdown.includes("No genuine issues detected") || 
    rawMarkdown.includes("No critical issues detected") ||
    rawMarkdown.includes("The code is secure, correct, and production-ready");

  const issueRegex =
    /###\s*(?:\[Severity:\s*)?(?:\[)?(Critical|High|Medium|Low|Info)(?:\])?(?:\s*:\s*|\s+)(.+?)\n([\s\S]*?)(?=(?:###|\n##|$))/gi;

  let match;
  let issueId = 1;

  while ((match = issueRegex.exec(rawMarkdown)) !== null) {
    const rawSeverity = match[1];
    const title = match[2]?.trim() || "Detected Issue";
    const body = match[3] || "";

    const severity = (
      rawSeverity.charAt(0).toUpperCase() + rawSeverity.slice(1).toLowerCase()
    ) as Severity;

    const catMatch = body.match(/\*\*Category:\*\*\s*(Bug|Security|Performance|Maintainability|Style)/i);
    let category: CodeIssue["category"] = "bug";
    if (catMatch && catMatch[1]) {
      const c = catMatch[1].toLowerCase();
      if (c === "security") category = "security";
      else if (c === "performance") category = "performance";
      else if (c === "maintainability") category = "maintainability";
      else if (c === "style") category = "style";
    }

    const locMatch = body.match(/\*\*Location:\*\*\s*(.+)/i);
    const lineNumber = locMatch ? locMatch[1].trim() : undefined;

    const expMatch = body.match(
      /\*\*Explanation:\*\*\s*([\s\S]*?)(?=\n-\s*\*\*Recommendation|\n-\s*\*\*Correction|\n```|$)/i
    );
    const explanation = expMatch ? expMatch[1].trim() : "";

    const recMatch = body.match(
      /\*\*Recommendation:\*\*\s*([\s\S]*?)(?=\n-\s*\*\*Correction|\n```|$)/i
    );
    const recommendation = recMatch ? recMatch[1].trim() : "";

    const snippetMatch = body.match(/```[\w-]*\n([\s\S]*?)```/);
    const correctedSnippet = snippetMatch ? snippetMatch[1].trim() : undefined;

    result.issues.push({
      id: `issue_${issueId++}`,
      title,
      severity,
      category,
      lineNumber,
      explanation: explanation || body.substring(0, 200),
      recommendation,
      correctedSnippet,
    });

    if (severity === "Critical") result.metrics.criticalCount++;
    else if (severity === "High") result.metrics.highCount++;
    else if (severity === "Medium") result.metrics.mediumCount++;
    else if (severity === "Low") result.metrics.lowCount++;
  }

  // 9. Clean Code Final Validation
  if (result.issues.length === 0 || isExplicitlyClean) {
    if (isExplicitlyClean && result.issues.length === 0) {
      result.correctionRequired = false;
      result.metrics.cleanChecksCount = 5;
      if (result.metrics.qualityScore < 95) {
        result.metrics.qualityScore = 100;
      }
      result.metrics.criticalCount = 0;
      result.metrics.highCount = 0;
      result.metrics.mediumCount = 0;
      result.metrics.lowCount = 0;
    }
  }

  // If issues exist, correction is required
  if (result.issues.length > 0) {
    result.correctionRequired = true;
  }

  return result;
}
