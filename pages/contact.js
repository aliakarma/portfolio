import Head from 'next/head'
import { useState, useRef, useEffect } from 'react'
import { m } from 'framer-motion'
import {
  Mail, Github, Linkedin, BookOpen, Copy, Check,
  MapPin, MessageSquare, Link2, GraduationCap
} from 'lucide-react'
import Meta from '../components/Meta'
import PageTransition from '../components/PageTransition'
import SectionReveal from '../components/SectionReveal'
import { profile } from '../data/profile'
import { SITE_URL } from '../data/site'
import { jsonLd } from '../lib/jsonld'
import { siteCounts } from '../lib/content'
import { copyText } from '../lib/browser'

export async function getStaticProps() {
  return { props: { counts: siteCounts() } }
}

const CONTACT_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  name: `Contact ${profile.name}`,
  url: `${SITE_URL}/contact/`,
  description: profile.collaboration,
  mainEntity: {
    '@type': 'Person',
    name: profile.name,
    url: `${SITE_URL}/`,
    email: `mailto:${profile.email}`,
    jobTitle: profile.title,
    affiliation: [
      { '@type': 'CollegeOrUniversity', name: profile.institution },
      { '@type': 'CollegeOrUniversity', name: 'King Fahd University of Petroleum and Minerals (KFUPM)' },
    ],
    address: { '@type': 'PostalAddress', addressLocality: 'Madinah', addressCountry: 'SA' },
    sameAs: [profile.linkedin, profile.github, profile.scholar, profile.orcid].filter(Boolean),
  },
}

function CopyEmailRow({ icon, label, value }) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const handleCopy = async () => {
    if (await copyText(value)) {
      clearTimeout(timerRef.current)
      setCopied(true)
      timerRef.current = setTimeout(() => setCopied(false), 2200)
    }
  }

  return (
    <div className="flex items-center gap-3 glass-card p-4">
      <div className="text-gold-400 flex-shrink-0" aria-hidden="true">{icon}</div>
      <div className="flex-1 min-w-0">
        {label && <p className="font-mono text-xs text-parchment-400 uppercase tracking-wider">{label}</p>}
        <p className="font-mono text-sm text-parchment-200 truncate">{value}</p>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? `${value} copied` : `Copy ${value} to clipboard`}
        className={`flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 border transition-all min-h-[36px] flex-shrink-0 ${copied
          ? 'border-emerald-500/50 text-emerald-400'
          : 'border-parchment-400/25 text-parchment-300 hover:border-gold-500/40 hover:text-gold-400'
          }`}
      >
        {copied
          ? <><Check size={12} aria-hidden="true" /> Copied!</>
          : <><Copy size={12} aria-hidden="true" /> Copy</>
        }
      </button>
    </div>
  )
}

const socialLinks = [
  { label: 'Google Scholar', sub: 'Academic publications', icon: <BookOpen size={20} />, href: profile.scholar, color: 'text-blue-400' },
  { label: 'GitHub', sub: '@aliakarma', icon: <Github size={20} />, href: profile.github, color: 'text-parchment-200' },
  { label: 'LinkedIn', sub: 'Professional network', icon: <Linkedin size={20} />, href: profile.linkedin, color: 'text-blue-400' },
  ...(profile.orcid ? [
    { label: 'ORCID', sub: profile.orcid.split('/').pop(), icon: <Link2 size={20} />, href: profile.orcid, color: 'text-emerald-400' },
  ] : []),
]

const inputClass =
  'w-full bg-noir-700 border border-noir-500 hover:border-gold-500/30 focus:border-gold-500/60 text-parchment-100 px-4 py-3 font-mono text-[16px] sm:text-sm outline-none transition-colors placeholder-parchment-400/45 rounded-sm'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const [copiedMsg, setCopiedMsg] = useState(false)
  const sentTimerRef = useRef(null)
  const copyTimerRef = useRef(null)

  useEffect(() => () => {
    clearTimeout(sentTimerRef.current)
    clearTimeout(copyTimerRef.current)
  }, [])

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Please enter your name.'
    if (!form.email.trim()) next.email = 'Please enter your email address.'
    else if (!EMAIL_RE.test(form.email.trim())) next.email = 'Please enter a valid email address.'
    if (!form.message.trim()) next.message = 'Please write a short message.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const buildDraft = () => {
    const subject = form.subject.trim() || `Message from ${form.name.trim()} via aliakarma.codes`
    const body = `${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`
    return { subject, body }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    const { subject, body } = buildDraft()
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    clearTimeout(sentTimerRef.current)
    setSent(true)
    sentTimerRef.current = setTimeout(() => setSent(false), 6000)
  }

  const handleCopyMessage = async () => {
    if (!validate()) return
    const { subject, body } = buildDraft()
    const payload = `To: ${profile.email}\nSubject: ${subject}\n\n${body}`
    if (await copyText(payload)) {
      clearTimeout(copyTimerRef.current)
      setCopiedMsg(true)
      copyTimerRef.current = setTimeout(() => setCopiedMsg(false), 3000)
    }
  }

  const updateField = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value })
    if (errors[key]) setErrors({ ...errors, [key]: undefined })
  }

  return (
    <>
      <Meta
        title="Contact"
        description={`Contact ${profile.name}. ${profile.collaboration}`}
      />
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(CONTACT_JSONLD) }}
        />
      </Head>

      <PageTransition>
        <div className="min-h-screen pt-28 pb-24">
          <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">

            {/* HEADER */}
            <SectionReveal>
              <div className="mb-16">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-8 h-px bg-gold-500/60" aria-hidden="true" />
                  <span className="font-mono text-xs text-gold-400 tracking-widest uppercase">Contact</span>
                </div>
                <h1
                  className="font-display font-light text-parchment-100 mb-4"
                  style={{ fontSize: 'clamp(2.25rem, 8vw, 4.5rem)' }}
                >
                  Get In <span className="gold-text italic">Touch</span>
                </h1>
                <p className="font-body text-parchment-300 max-w-xl">
                  {profile.collaboration}
                </p>
                <div className="section-divider mt-8" />
              </div>
            </SectionReveal>

            <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">

              {/* LEFT — contact info */}
              <div className="lg:col-span-2 space-y-8">
                <SectionReveal>
                  <div>
                    <h2 className="font-display text-xl text-parchment-100 mb-4">Direct Contact</h2>
                    <div className="space-y-3">
                      <CopyEmailRow icon={<Mail size={18} />} label="Primary" value={profile.email} />
                      {profile.academicEmail && (
                        <CopyEmailRow icon={<GraduationCap size={18} />} label="University" value={profile.academicEmail} />
                      )}
                      <div className="flex items-center gap-3 glass-card p-4">
                        <MapPin size={18} className="text-gold-400 flex-shrink-0" aria-hidden="true" />
                        <span className="font-mono text-sm text-parchment-200">{profile.location}</span>
                      </div>
                    </div>
                  </div>
                </SectionReveal>

                <SectionReveal delay={0.1}>
                  <div>
                    <h2 className="font-display text-xl text-parchment-100 mb-4">Academic &amp; Social</h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3">
                      {socialLinks.map(link => (
                        <m.a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${link.label}: ${link.sub} (opens in new tab)`}
                          whileHover={{ x: 4 }}
                          className="flex items-center gap-4 glass-card p-4 group min-h-[56px]"
                        >
                          <div className={`${link.color} group-hover:scale-110 transition-transform flex-shrink-0`} aria-hidden="true">
                            {link.icon}
                          </div>
                          <div className="min-w-0">
                            <p className="font-mono text-sm text-parchment-100">{link.label}</p>
                            <p className="font-mono text-xs text-parchment-300/85 truncate">{link.sub}</p>
                          </div>
                        </m.a>
                      ))}
                    </div>
                  </div>
                </SectionReveal>

                <SectionReveal delay={0.2}>
                  <div className="glass-card p-5 border border-gold-500/15">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse flex-shrink-0" aria-hidden="true" />
                      <span className="font-mono text-xs text-green-400 tracking-wide">Available for collaboration</span>
                    </div>
                    <p className="font-body text-sm text-parchment-300">
                      Seeking graduate research positions and collaborations in agentic AI,
                      AI verification and validation, and secure AI.
                    </p>
                  </div>
                </SectionReveal>
              </div>

              {/* RIGHT — contact form */}
              <div className="lg:col-span-3">
                <SectionReveal delay={0.1}>
                  <div className="glass-card p-5 sm:p-8">
                    <div className="flex items-center gap-3 mb-6">
                      <MessageSquare size={18} className="text-gold-400" aria-hidden="true" />
                      <h2 className="font-display text-xl text-parchment-100">Send a Message</h2>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="contact-name" className="font-mono text-xs text-parchment-300 tracking-widest uppercase mb-2 block">
                            Name <span className="text-gold-400">*</span>
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            name="name"
                            placeholder="Your name"
                            value={form.name}
                            onChange={updateField('name')}
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={errors.name ? 'error-name' : undefined}
                            required
                            autoComplete="name"
                            className={`${inputClass} ${errors.name ? 'border-crimson-400' : ''}`}
                          />
                          {errors.name && (
                            <p id="error-name" role="alert" className="font-mono text-xs text-crimson-400 mt-1.5">{errors.name}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="contact-email" className="font-mono text-xs text-parchment-300 tracking-widest uppercase mb-2 block">
                            Email <span className="text-gold-400">*</span>
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            name="email"
                            placeholder="your@email.com"
                            value={form.email}
                            onChange={updateField('email')}
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? 'error-email' : undefined}
                            required
                            autoComplete="email"
                            className={`${inputClass} ${errors.email ? 'border-crimson-400' : ''}`}
                          />
                          {errors.email && (
                            <p id="error-email" role="alert" className="font-mono text-xs text-crimson-400 mt-1.5">{errors.email}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="contact-subject" className="font-mono text-xs text-parchment-300 tracking-widest uppercase mb-2 block">
                          Subject
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          name="subject"
                          placeholder="Research collaboration, question…"
                          value={form.subject}
                          onChange={updateField('subject')}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-message" className="font-mono text-xs text-parchment-300 tracking-widest uppercase mb-2 block">
                          Message <span className="text-gold-400">*</span>
                        </label>
                        <textarea
                          id="contact-message"
                          name="message"
                          placeholder="Your message…"
                          rows={5}
                          value={form.message}
                          onChange={updateField('message')}
                          aria-invalid={Boolean(errors.message)}
                          aria-describedby={errors.message ? 'error-message' : undefined}
                          required
                          className={`${inputClass} resize-none ${errors.message ? 'border-crimson-400' : ''}`}
                        />
                        {errors.message && (
                          <p id="error-message" role="alert" className="font-mono text-xs text-crimson-400 mt-1.5">{errors.message}</p>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3">
                        <m.button
                          type="submit"
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          className={`flex-1 py-4 font-mono text-xs tracking-widest uppercase font-bold transition-all flex items-center justify-center gap-2 min-h-[52px] shadow-lg ${sent
                            ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                            : 'bg-gold-500 text-noir-900 hover:bg-gold-400 shadow-gold-500/20'
                            }`}
                        >
                          {sent ? (
                            <><Check size={16} aria-hidden="true" /> Opening your email app…</>
                          ) : (
                            'Send via Email App'
                          )}
                        </m.button>

                        <button
                          type="button"
                          onClick={handleCopyMessage}
                          className={`px-5 py-4 border font-mono text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2 min-h-[52px] ${copiedMsg
                            ? 'border-emerald-500/60 text-emerald-400 bg-emerald-900/20'
                            : 'border-gold-500/40 text-gold-400 hover:bg-gold-500/10'
                            }`}
                        >
                          {copiedMsg
                            ? <><Check size={14} aria-hidden="true" /> Message Copied</>
                            : <><Copy size={14} aria-hidden="true" /> Copy Draft</>
                          }
                        </button>
                      </div>

                      <p className="font-mono text-xs text-parchment-300/80 text-center" aria-live="polite">
                        {sent
                          ? <>If no mail app opened, use <strong>Copy Draft</strong> or email{' '}
                            <a href={`mailto:${profile.email}`} className="text-gold-400 underline">{profile.email}</a>.
                          </>
                          : 'Opens in your email app (or copy draft for webmail) · response time: 24–48 hours.'}
                      </p>
                    </form>
                  </div>
                </SectionReveal>
              </div>
            </div>

          </div>
        </div>
      </PageTransition>
    </>
  )
}
