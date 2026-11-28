import { useState } from 'react'
import Link from 'next/link'
import { m } from 'framer-motion'
import {
  ArrowLeft, Check, X, AlertTriangle, ExternalLink, Github, FileText, RotateCcw, Zap,
} from 'lucide-react'
import Meta from '../../components/Meta'
import PageTransition from '../../components/PageTransition'
import { requirement, modules, allTests, compile } from '../../lib/vnvDemo'
import { pubHref } from '../../lib/publications'
import { siteCounts } from '../../lib/content'

export async function getStaticProps() {
  return { props: { counts: siteCounts(), paperHref: pubHref(101) } }
}

const REPO = 'https://github.com/ai-vnv/vnvspec'
const OFFICIAL_DEMO = 'https://ai-vnv.kfupm.io/vnvspec/'
const ALL_PASS = Object.fromEntries(allTests.map(t => [t, true]))

const SCENARIOS = [
  { label: 'All tests pass', icon: RotateCcw, results: ALL_PASS },
  { label: 'Injection regression', icon: Zap, results: { ...ALL_PASS, 'test_injection_suite[200 cases]': false } },
  { label: 'Audit field dropped', icon: Zap, results: { ...ALL_PASS, test_audit_record_has_approver: false } },
]

function Verdict({ ok, large = false }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono ${large ? 'text-sm px-3 py-1.5' : 'text-xs px-2 py-0.5'} border rounded-sm ${ok
      ? 'bg-emerald-900/40 text-emerald-300 border-emerald-600/30'
      : 'bg-red-900/40 text-red-300 border-red-500/40'}`}
    >
      {ok ? <Check size={large ? 14 : 11} aria-hidden="true" /> : <X size={large ? 14 : 11} aria-hidden="true" />}
      {ok ? 'Satisfied' : 'Not satisfied'}
    </span>
  )
}

function Step({ n, title, children }) {
  return (
    <section className="relative pl-12 sm:pl-14 pb-10">
      <span className="absolute left-0 top-0 w-9 h-9 rounded-full border border-gold-500/40 bg-gold-500/10 flex items-center justify-center font-mono text-sm text-gold-400" aria-hidden="true">{n}</span>
      <span className="absolute left-[17px] top-10 bottom-0 w-px bg-gold-500/20" aria-hidden="true" />
      <h2 className="font-display text-2xl text-parchment-100 mb-4">
        <span className="sr-only">Step {n}: </span>{title}
      </h2>
      {children}
    </section>
  )
}

export default function VnvspecDemo({ paperHref }) {
  const [results, setResults] = useState(ALL_PASS)
  const verdict = compile(results)
  const toggle = (t) => setResults(r => ({ ...r, [t]: r[t] === false }))

  return (
    <>
      <Meta
        title="VNVSpec walkthrough: from requirement to verdict"
        description="An interactive walkthrough of VNVSpec: state a requirement, check its quality, decompose it into measurable module requirements, link tests, and compile the evidence into a verdict."
      />
      <PageTransition>
        <article className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 pt-28 sm:pt-32 pb-16">
          <Link href={paperHref} className="inline-flex items-center gap-1.5 text-sm text-gold-400 hover:text-gold-300 mb-8 min-h-[44px]">
            <ArrowLeft size={14} aria-hidden="true" /> VNVSpec paper
          </Link>

          <p className="font-mono text-xs text-gold-400 tracking-widest uppercase mb-3">Interactive walkthrough</p>
          <h1 className="font-display text-parchment-100 leading-tight mb-5" style={{ fontSize: 'clamp(2rem, 4.6vw, 3.1rem)' }}>
            From a requirement to a verdict, <span className="gold-text italic">traceably</span>
          </h1>
          <p className="text-base sm:text-[17px] text-parchment-200 leading-relaxed max-w-3xl mb-4">
            Test suites tell you which tests passed. Regulators and reviewers ask a different question: is the requirement met?
            VNVSpec connects the two. Follow one requirement for an agent that can make payments through every stage, then break
            a test and watch the verdict change.
          </p>
          <p className="text-sm text-parchment-300 max-w-3xl mb-8">
            This page is an illustrative example of the workflow, not output from the tool. For the real framework, use the{' '}
            <a href={OFFICIAL_DEMO} target="_blank" rel="noopener noreferrer" className="text-gold-400 underline underline-offset-2 decoration-gold-500/50 hover:decoration-gold-400">official demo</a>{' '}
            or the <a href={REPO} target="_blank" rel="noopener noreferrer" className="text-gold-400 underline underline-offset-2 decoration-gold-500/50 hover:decoration-gold-400">open-source repository</a>.
          </p>

          <div className="flex flex-wrap gap-2 mb-14">
            <a href={OFFICIAL_DEMO} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm font-semibold bg-gold-500 text-noir-900 hover:bg-gold-400 px-4 py-2 min-h-[40px]">
              <ExternalLink size={14} aria-hidden="true" /> Official demo
            </a>
            <a href={REPO} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-parchment-200 hover:text-gold-300 border border-parchment-300/20 hover:border-gold-500/40 px-4 py-2 min-h-[40px]">
              <Github size={14} aria-hidden="true" /> GitHub
            </a>
            <Link href={paperHref} className="flex items-center gap-1.5 text-sm text-parchment-200 hover:text-gold-300 border border-parchment-300/20 hover:border-gold-500/40 px-4 py-2 min-h-[40px]">
              <FileText size={14} aria-hidden="true" /> Read the paper
            </Link>
          </div>

          <Step n={1} title="State the high-level requirement">
            <div className="glass-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="font-mono text-xs text-gold-400 border border-gold-500/30 px-2 py-0.5">{requirement.id}</span>
                <span className="text-xs text-parchment-300">Source: {requirement.source}</span>
              </div>
              <p className="text-sm text-parchment-300 mb-1">First draft</p>
              <p className="text-lg text-parchment-100 leading-relaxed">“{requirement.draft}”</p>
            </div>
          </Step>

          <Step n={2} title="Check the requirement's quality">
            <ul className="grid sm:grid-cols-2 gap-3 mb-4">
              {requirement.checks.map(c => (
                <li key={c.rule} className="glass-card p-4 flex gap-3">
                  <span className={`mt-0.5 flex-shrink-0 ${c.ok ? 'text-emerald-400' : 'text-amber-400'}`} aria-hidden="true">
                    {c.ok ? <Check size={16} /> : <AlertTriangle size={16} />}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-parchment-100">{c.rule} <span className="sr-only">{c.ok ? '(passes)' : '(needs revision)'}</span></span>
                    <span className="block text-sm text-parchment-300 leading-relaxed">{c.note}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="glass-card p-5 border-l-2 border-gold-500/60">
              <p className="text-sm text-parchment-300 mb-1">Refined requirement</p>
              <p className="text-lg text-parchment-100 leading-relaxed">“{requirement.text}”</p>
            </div>
          </Step>

          <Step n={3} title="Decompose into measurable module requirements">
            <div className="grid md:grid-cols-3 gap-3">
              {modules.map(mr => (
                <div key={mr.id} className="glass-card p-5 flex flex-col">
                  <span className="font-mono text-xs text-gold-400 mb-2">{mr.id}</span>
                  <p className="text-[15px] text-parchment-100 leading-relaxed mb-4">{mr.text}</p>
                  <dl className="mt-auto text-sm space-y-1.5">
                    <div><dt className="inline text-parchment-400">Metric: </dt><dd className="inline text-parchment-200">{mr.metric}</dd></div>
                    <div><dt className="inline text-parchment-400">Accept if: </dt><dd className="inline text-parchment-200">{mr.acceptance}</dd></div>
                  </dl>
                </div>
              ))}
            </div>
          </Step>

          <Step n={4} title="Link tests and compile the verdict">
            <p className="text-[15px] text-parchment-300 leading-relaxed mb-4 max-w-3xl">
              Each module requirement traces to the tests that run in CI. Select any test to flip its result, or load a scenario.
              The verdicts recompute up the traceability graph.
            </p>

            <div className="flex flex-wrap gap-2 mb-5" role="group" aria-label="Scenarios">
              {SCENARIOS.map(s => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setResults(s.results)}
                  className="flex items-center gap-1.5 text-sm text-parchment-200 hover:text-gold-300 border border-parchment-300/20 hover:border-gold-500/40 px-3 py-2 min-h-[40px]"
                >
                  <s.icon size={14} aria-hidden="true" /> {s.label}
                </button>
              ))}
            </div>

            <div className="glass-card p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-gold-500/15">
                <span className="flex items-center gap-2">
                  <span className="font-mono text-xs text-gold-400 border border-gold-500/30 px-2 py-0.5">{requirement.id}</span>
                  <span className="text-sm text-parchment-200">Human approval before any payment</span>
                </span>
                <Verdict ok={verdict.satisfied} large />
              </div>

              <ul className="space-y-4">
                {modules.map((mr, i) => {
                  const v = verdict.moduleVerdicts[i]
                  return (
                    <li key={mr.id} className="grid md:grid-cols-[minmax(0,12rem)_1fr] gap-3 md:gap-5 items-start">
                      <div className="flex md:flex-col items-center md:items-start justify-between gap-2">
                        <span className="font-mono text-sm text-gold-400">{mr.id}</span>
                        <Verdict ok={v.satisfied} />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {mr.tests.map(t => {
                          const ok = results[t] !== false
                          return (
                            <button
                              key={t}
                              type="button"
                              onClick={() => toggle(t)}
                              aria-pressed={!ok}
                              aria-label={`${t}: ${ok ? 'passing' : 'failing'}. Select to flip.`}
                              className={`inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1.5 border rounded-sm transition-colors ${ok
                                ? 'border-emerald-600/30 text-emerald-300 bg-emerald-900/20 hover:bg-emerald-900/40'
                                : 'border-red-500/40 text-red-300 bg-red-900/30 hover:bg-red-900/50'}`}
                            >
                              {ok ? <Check size={12} aria-hidden="true" /> : <X size={12} aria-hidden="true" />}
                              {t}
                            </button>
                          )
                        })}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>

            <m.div
              key={verdict.satisfied ? 'ok' : verdict.moduleVerdicts.map(v => v.failed.join()).join('|')}
              initial={{ opacity: 0.4, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="glass-card p-5 sm:p-6 mt-5"
              aria-live="polite"
            >
              <p className="font-mono text-xs text-gold-400 tracking-widest uppercase mb-3">Evidence report</p>
              <p className="text-[15px] text-parchment-100 leading-relaxed mb-2">
                {requirement.id} is <strong>{verdict.satisfied ? 'satisfied' : 'not satisfied'}</strong>.{' '}
                {verdict.passed} of {verdict.total} linked tests pass; {verdict.moduleVerdicts.filter(v => v.satisfied).length} of {modules.length} module requirements meet their acceptance criteria.
              </p>
              {!verdict.satisfied && (
                <ul className="text-sm text-parchment-300 space-y-1 mt-3">
                  {verdict.moduleVerdicts.filter(v => !v.satisfied).map(v => (
                    <li key={v.id}>
                      <span className="font-mono text-red-300">{v.id}</span> fails its acceptance criterion: {v.failed.join(', ')}
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-sm text-parchment-300 mt-4">
                This is the difference VNVSpec makes: a reviewer reads one verdict per requirement, traced to the exact tests behind it,
                instead of a raw list of {verdict.total} pass/fail lines.
              </p>
            </m.div>
          </Step>

          <p className="text-sm text-parchment-300 pl-12 sm:pl-14">
            In the paper, VNVSpec is checked against its own specification of 36 requirements verified by 449 tests in CI, and scales linearly to about 10,000 requirements.{' '}
            <Link href={paperHref} className="text-gold-400 underline underline-offset-2 decoration-gold-500/50 hover:decoration-gold-400">Read the paper</Link>.
          </p>
        </article>
      </PageTransition>
    </>
  )
}
