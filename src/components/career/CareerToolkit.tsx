"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Briefcase, Calculator, CheckCircle2, FileCheck2, FileText } from "lucide-react";
import { DesktopBreadcrumbBar } from "@/components/shell/AppShell";
import { CopyButton, Input, InspectorMetricGrid, SegmentedControl, Textarea, ToolActionBar, WorkbenchPane } from "@/components/tool";
import { Button } from "@/components/ui/Button";

const SAMPLE_RESUME = `Senior Full-Stack Engineer — React, TypeScript, Next.js, Node.js, PostgreSQL, Docker, AWS.
Led architecture migration to static edge deployments reducing p95 latency by 42%.
Built automated CI/CD pipelines, Playwright end-to-end test suites, and WebAssembly image tools.`;

const SAMPLE_JD = `We are seeking a Senior Full-Stack Engineer experienced in TypeScript, React, Next.js, PostgreSQL, Kubernetes, CI/CD, Testing, Security, and performance optimization to lead core web platform initiatives.`;

const ACTION_VERBS = new Set(["led", "built", "designed", "launched", "reduced", "improved", "scaled", "shipped", "architected", "automated", "delivered", "optimized", "mentored", "created"]);

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "are", "you", "your", "will", "have", "our", "who",
  "seeking", "experienced", "lead", "core", "work", "into", "over", "able", "must", "well", "high",
  "to", "in", "on", "at", "by", "of", "as", "or", "an", "is", "we", "be", "so", "it", "up", "no", "if",
]);

function extractTerms(text: string): string[] {
  const words = text.toLowerCase().match(/[a-z][a-z0-9+#./-]{1,}/g) ?? [];
  const cleaned = words
    .map((w) => w.replace(/^[^a-z0-9]+|[^a-z0-9+#]+$/g, ""))
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  return Array.from(new Set(cleaned));
}

type CareerTab = "ats" | "comp" | "bio";

function CareerTabSync({ onSelectTab }: { onSelectTab: (tab: CareerTab) => void }) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const requested = searchParams.get("tab");
    if (requested === "ats" || requested === "comp" || requested === "bio") {
      onSelectTab(requested);
    }
  }, [onSelectTab, searchParams]);

  return null;
}

export function CareerToolkit() {
  const [tab, setTab] = useState<CareerTab>("ats");
  const [resume, setResume] = useState(SAMPLE_RESUME);
  const [jobDesc, setJobDesc] = useState(SAMPLE_JD);

  // Offer Breakdown state
  const [baseSalary, setBaseSalary] = useState(145000);
  const [bonusPct, setBonusPct] = useState(12);
  const [annualEquity, setAnnualEquity] = useState(35000);
  const [signOn, setSignOn] = useState(15000);
  const [taxRatePct, setTaxRatePct] = useState(26);

  // LinkedIn Bio Polisher state
  const [roleTitle, setRoleTitle] = useState("Senior Product Engineer");
  const [skillsCsv, setSkillsCsv] = useState("TypeScript, Next.js, Edge Architecture, Design Systems");
  const [impactLine, setImpactLine] = useState("Shipping fast offline-first web tools with zero external data leakage.");

  const atsStats = useMemo(() => {
    const jdTerms = extractTerms(jobDesc);
    const resTerms = new Set(extractTerms(resume));
    const matched = jdTerms.filter((t) => resTerms.has(t));
    const missing = jdTerms.filter((t) => !resTerms.has(t));
    const score = jdTerms.length ? Math.round((matched.length / jdTerms.length) * 100) : 0;
    const words = resume.trim() ? resume.trim().split(/\s+/).length : 0;
    const verbsUsed = extractTerms(resume).filter((w) => ACTION_VERBS.has(w));
    return { score, matched, missing, words, verbsUsed };
  }, [resume, jobDesc]);

  const compStats = useMemo(() => {
    const bonusAmt = baseSalary * (bonusPct / 100);
    const year1Total = baseSalary + bonusAmt + annualEquity + signOn;
    const recurringAnnual = baseSalary + bonusAmt + annualEquity;
    const netAnnual = recurringAnnual * (1 - taxRatePct / 100);
    const hourlyEq = recurringAnnual / 2080;
    return { bonusAmt, year1Total, recurringAnnual, netAnnual, hourlyEq };
  }, [annualEquity, baseSalary, bonusPct, signOn, taxRatePct]);

  const generatedHeadline = `${roleTitle} | ${skillsCsv.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 4).join(" · ")}`;
  const generatedAbout = `${roleTitle} focused on ${skillsCsv}.\n\nRecent highlight:\n• ${impactLine}\n\nOpen to engineering leadership, privacy-first software, and high-craft web teams.`;

  return (
    <div className="min-w-0">
      <Suspense fallback={null}>
        <CareerTabSync onSelectTab={setTab} />
      </Suspense>
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow="Career Toolkit" />
      <div className="mx-auto max-w-[1160px] space-y-6 px-4 py-6 pb-12 sm:px-6">

      <header className="space-y-2">
        <p className="inline-flex items-center gap-1.5 font-mono text-[11.5px] font-semibold text-[var(--ink-3)]">
          <Briefcase className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
          <span>Private local career workspace · zero uploads</span>
        </p>
        <h1 className="font-display text-[32px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[var(--ink)]">
          Career & Resume Toolkit
        </h1>
        <p className="max-w-2xl text-[14.5px] leading-relaxed text-[var(--ink-2)]">
          Match your resume against job descriptions, compare job offers, and format career headlines directly in your browser.
        </p>
      </header>

      <ToolActionBar>
        <SegmentedControl
          ariaLabel="Career toolkit mode"
          value={tab}
          onChange={setTab}
          options={[
            { value: "ats", label: "ATS Keyword Matcher" },
            { value: "comp", label: "Offer & Comp Breakdown" },
            { value: "bio", label: "LinkedIn & Bio Polisher" },
          ]}
        />
        {tab === "ats" ? (
          <Button size="sm" variant="secondary" onClick={() => { setResume(SAMPLE_RESUME); setJobDesc(SAMPLE_JD); }}>
            <FileText className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
            Load Sample Resume & JD
          </Button>
        ) : null}
      </ToolActionBar>

      {tab === "ats" ? (
        <div className="space-y-4">
          <InspectorMetricGrid
            metrics={[
              { label: "ATS Keyword Match", value: `${atsStats.score}%` },
              { label: "Matched Terms", value: atsStats.matched.length },
              { label: "Missing Keywords", value: atsStats.missing.length },
              { label: "Action Verbs / Words", value: `${atsStats.verbsUsed.length} / ${atsStats.words}` },
            ]}
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <WorkbenchPane title="Your Resume / Experience">
              <Textarea aria-label="Resume text" value={resume} onChange={(e) => setResume(e.target.value)} className="min-h-[220px] border-0 font-mono text-[12.5px]" />
            </WorkbenchPane>
            <WorkbenchPane title="Target Job Description">
              <Textarea aria-label="Job description text" value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} className="min-h-[220px] border-0 font-mono text-[12.5px]" />
            </WorkbenchPane>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <WorkbenchPane title={`Matched Keywords (${atsStats.matched.length})`}>
              {atsStats.matched.length === 0 ? (
                <p className="p-4 text-[13px] text-[var(--ink-3)]">
                  No matching terms found between your resume and job description yet.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2 p-4">
                  {atsStats.matched.map((term) => (
                    <span
                      key={term}
                      className="inline-flex items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--success)] bg-[var(--success-soft)] px-2.5 py-1 font-mono text-[12px] font-semibold text-[var(--ink)]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" strokeWidth={2.25} aria-hidden="true" />
                      {term}
                    </span>
                  ))}
                </div>
              )}
            </WorkbenchPane>
            <WorkbenchPane title={`Gaps / Missing Signals (${atsStats.missing.length})`}>
              {atsStats.missing.length === 0 ? (
                <p className="p-4 text-[13px] text-[var(--ink-3)]">
                  All extracted terms from the job description are already covered.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2 p-4">
                  {atsStats.missing.slice(0, 30).map((term) => (
                    <span
                      key={term}
                      className="inline-flex items-center rounded-[var(--r-sm)] border border-[var(--warning)] bg-[var(--warning-soft)] px-2.5 py-1 font-mono text-[12px] font-semibold text-[var(--ink)]"
                    >
                      {term}
                    </span>
                  ))}
                </div>
              )}
            </WorkbenchPane>
          </div>
        </div>
      ) : tab === "comp" ? (
        <div className="space-y-4">
          <div className="card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label htmlFor="comp-base" className="text-[12px] font-semibold">Base Salary ($)</label>
              <Input id="comp-base" type="number" value={String(baseSalary)} onChange={(e) => setBaseSalary(Number(e.target.value) || 0)} className="mt-1 font-mono" />
            </div>
            <div>
              <label htmlFor="comp-bonus" className="text-[12px] font-semibold">Target Bonus (%)</label>
              <Input id="comp-bonus" type="number" value={String(bonusPct)} onChange={(e) => setBonusPct(Number(e.target.value) || 0)} className="mt-1 font-mono" />
            </div>
            <div>
              <label htmlFor="comp-equity" className="text-[12px] font-semibold">Annual Equity ($/yr)</label>
              <Input id="comp-equity" type="number" value={String(annualEquity)} onChange={(e) => setAnnualEquity(Number(e.target.value) || 0)} className="mt-1 font-mono" />
            </div>
            <div>
              <label htmlFor="comp-signon" className="text-[12px] font-semibold">Year-1 Sign-On ($)</label>
              <Input id="comp-signon" type="number" value={String(signOn)} onChange={(e) => setSignOn(Number(e.target.value) || 0)} className="mt-1 font-mono" />
            </div>
            <div>
              <label htmlFor="comp-tax" className="text-[12px] font-semibold">Est. Tax Rate (%)</label>
              <Input id="comp-tax" type="number" value={String(taxRatePct)} onChange={(e) => setTaxRatePct(Number(e.target.value) || 0)} className="mt-1 font-mono" />
            </div>
          </div>

          <InspectorMetricGrid
            metrics={[
              { label: "Year-1 Total Comp", value: `$${Math.round(compStats.year1Total).toLocaleString()}` },
              { label: "Recurring Annual TC", value: `$${Math.round(compStats.recurringAnnual).toLocaleString()}` },
              { label: "Est. Monthly Net", value: `$${Math.round(compStats.netAnnual / 12).toLocaleString()}` },
              { label: "Hourly Equiv (2080h)", value: `$${compStats.hourlyEq.toFixed(2)}/hr` },
            ]}
          />
          <p className="flex items-center gap-2 text-[12px] text-[var(--ink-3)]">
            <Calculator className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
            Target bonus contributes ${Math.round(compStats.bonusAmt).toLocaleString()}/yr before tax.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bio-role" className="text-[12px] font-semibold">Primary Role / Title</label>
              <Input id="bio-role" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label htmlFor="bio-skills" className="text-[12px] font-semibold">Core Skills (comma-separated)</label>
              <Input id="bio-skills" value={skillsCsv} onChange={(e) => setSkillsCsv(e.target.value)} className="mt-1" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="bio-impact" className="text-[12px] font-semibold">Key Highlight / Impact Statement</label>
              <Input id="bio-impact" value={impactLine} onChange={(e) => setImpactLine(e.target.value)} className="mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <WorkbenchPane title={`LinkedIn Headline (${generatedHeadline.length}/220 chars)`} actions={<CopyButton value={generatedHeadline} />}>
              <p className="p-4 text-[14px] font-bold text-[var(--ink)]">{generatedHeadline}</p>
            </WorkbenchPane>
            <WorkbenchPane title={`About Section (${generatedAbout.length}/2600 chars)`} actions={<CopyButton value={generatedAbout} />}>
              <pre className="whitespace-pre-wrap p-4 font-sans text-[13px] leading-relaxed text-[var(--ink-2)]">{generatedAbout}</pre>
            </WorkbenchPane>
          </div>
          <p className="flex items-center gap-2 text-[12px] text-[var(--ink-3)]">
            <FileCheck2 className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
            Headline stays well inside LinkedIn&apos;s 220-character mobile truncation limit.
          </p>
        </div>
      )}
      </div>
    </div>
  );
}
