import Head from 'next/head'
import Link from 'next/link'
import { m } from 'framer-motion'
import {
  MapPin, Calendar, Award, BookOpen, Microscope, GraduationCap,
  Github, Linkedin, Mail, Link2, FileText, Globe, Wrench, HeartHandshake
} from 'lucide-react'
import Meta from '../components/Meta'
import PageTransition from '../components/PageTransition'
import SectionReveal from '../components/SectionReveal'
import { profile } from '../data/profile'
import { SITE_URL, PROFILE_IMAGE_URL } from '../data/site'
import { jsonLd } from '../lib/jsonld'
import { siteCounts, findPublication } from '../lib/content'
import { pubHref } from '../lib/publications'

export async function getStaticProps() {
  // Short title + link for each paper cited in the research statement and funded research.
  const statementPapers = Object.fromEntries(
    profile.researchStatement.questions.flatMap(q => q.papers).map(id => {
      const p = findPublication(id)
      if (!p) throw new Error(`profile.researchStatement: no paper with id ${id}`)
      return [id, { title: p.title.split(':')[0], href: pubHref(id) }]
    }),
  )
  const fundedPapers = Object.fromEntries(
    (profile.funding ?? []).flatMap(f => f.publicationIds ?? []).map(id => {
      const p = findPublication(id)
      if (!p) throw new Error(`profile.funding: no paper with id ${id}`)
      return [id, { title: p.title.split(':')[0], href: pubHref(id) }]
    }),
  )
  return { props: { counts: siteCounts(), statementPapers, fundedPapers } }
}

export default function About({ counts, statementPapers, fundedPapers }) {
  const socialLinks = [
    { icon: <Github   size={16} />, href: profile.github,            label: 'GitHub' },
    { icon: <Linkedin size={16} />, href: profile.linkedin,          label: 'LinkedIn' },
    { icon: <Mail     size={16} />, href: `mailto:${profile.email}`, label: 'Email' },
    ...(profile.orcid ? [{ icon: <Link2 size={16} />, href: profile.orcid, label: 'ORCID Profile' }] : []),
  ]

  const ABOUT_JSONLD = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: `About ${profile.name}`,
    url: `${SITE_URL}/about/`,
    mainEntity: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: profile.name,
      url: `${SITE_URL}/`,
      image: PROFILE_IMAGE_URL,
      jobTitle: profile.title,
      description: profile.summary,
      affiliation: [
        {
          '@type': 'CollegeOrUniversity',
          name: profile.institution,
        },
        {
          '@type': 'CollegeOrUniversity',
          name: 'King Fahd University of Petroleum and Minerals (KFUPM)',
        },
      ],
      knowsAbout: profile.researchInterests.map(i => i.label),
      award: profile.awards.map(a => `${a.title} (${a.issuer}, ${a.year})`),
      sameAs: [
        profile.linkedin,
        profile.github,
        profile.scholar,
        ...(profile.orcid ? [profile.orcid] : []),
      ],
    },
  }

  return (
    <>
      <Meta
        title="About"
        description="About Ali Akarma: AI researcher at IU Madinah & KFUPM working on agentic AI, trustworthy AI, AI V&V, and secure multi-agent systems."
        type="profile"
      />
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(ABOUT_JSONLD) }}
        />
        <link rel="preload" as="image" href="/profile-384.avif" type="image/avif" fetchPriority="high" />
      </Head>

      <PageTransition>
        <div className="min-h-screen pt-28 pb-24">
          <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">

            <SectionReveal>
              <div className="mb-16">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-8 h-px bg-gold-500/60" aria-hidden="true" />
                  <span className="font-mono text-xs text-gold-400 tracking-widest uppercase">About</span>
                </div>
                <h1
                  className="font-display font-light text-parchment-100 mb-6"
                  style={{ fontSize: 'clamp(2.25rem, 8vw, 4.5rem)' }}
                >
                  The <span className="gold-text italic">Researcher</span>
                </h1>
                <div className="section-divider" />
              </div>
            </SectionReveal>

            <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">

              {/* Sidebar */}
              <div className="lg:col-span-1">
                <SectionReveal>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-6 items-start">
                    <div>
                      <div className="relative mb-6">
                        <div className="w-48 h-48 mx-auto sm:mx-0 border border-gold-500/30 bg-noir-700 flex items-center justify-center relative overflow-hidden">
                          <picture className="contents">
                            <source srcSet="/profile-384.avif" type="image/avif" />
                            <source srcSet="/profile-384.webp" type="image/webp" />
                            <img
                              src="/profile-384.png"
                              alt="Ali Akarma"
                              width={192}
                              height={192}
                              className="w-48 h-48 object-cover"
                            />
                          </picture>
                        </div>
                      </div>

                      <div className="space-y-3 mb-6">
                        {[
                          { icon: <MapPin        size={14} />, text: profile.location },
                          { icon: <GraduationCap size={14} />, text: profile.institution },
                          { icon: <BookOpen      size={14} />, text: 'Google Scholar', href: profile.scholar },
                          ...(profile.orcid ? [{ icon: <Link2 size={14} />, text: 'ORCID', href: profile.orcid }] : []),
                          { icon: <Microscope    size={14} />, text: `${counts.published} Publications · ${counts.underReview} Under Review${counts.planned ? ` · ${counts.planned} Planned` : ''}` },
                        ].map((item, i) => (
                          <div key={i} className="flex items-start gap-3 text-parchment-300">
                            <div className="text-gold-400 flex-shrink-0 mt-0.5" aria-hidden="true">{item.icon}</div>
                            {item.href ? (
                              <a
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-mono text-xs hover-underline text-gold-400 break-words"
                              >
                                {item.text}
                              </a>
                            ) : (
                              <span className="font-mono text-xs break-words">{item.text}</span>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Download CV button */}
                      <div className="mb-6">
                        <a
                          href={profile.cv}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Download CV (PDF) (opens in new tab)"
                          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto lg:w-full px-5 py-3 bg-gold-500 text-noir-900 font-mono text-xs font-bold tracking-widest uppercase hover:bg-gold-400 transition-all min-h-[44px]"
                        >
                          <FileText size={14} aria-hidden="true" /> Download CV (PDF)
                        </a>
                      </div>

                      {/* Social links */}
                      <div className="flex gap-3 mb-6 lg:mb-8 flex-wrap">
                        {socialLinks.map((s, i) => (
                          <a
                            key={i}
                            href={s.href}
                            target={s.href.startsWith('mailto') ? undefined : '_blank'}
                            rel={s.href.startsWith('mailto') ? undefined : 'noopener noreferrer'}
                            aria-label={s.label}
                            className="text-parchment-300/80 hover:text-gold-400 transition-colors p-1 min-h-[44px] min-w-[44px] flex items-center justify-center"
                          >
                            <span aria-hidden="true">{s.icon}</span>
                          </a>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="mb-8">
                        <h2 className="font-mono text-xs text-gold-400 tracking-widest uppercase mb-4">Research Areas</h2>
                        <div className="space-y-2">
                          {profile.researchInterests.map(({ label }) => (
                            <div key={label} className="flex items-start gap-2 text-parchment-300">
                              <div className="w-1 h-1 rounded-full bg-gold-400 mt-2 flex-shrink-0" aria-hidden="true" />
                              <span className="font-body text-sm leading-relaxed">{label}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {profile.languages && (
                        <div>
                          <h2 className="font-mono text-xs text-gold-400 tracking-widest uppercase mb-3 flex items-center gap-2">
                            <Globe size={12} aria-hidden="true" /> Languages
                          </h2>
                          <div className="space-y-1.5">
                            {profile.languages.map((lang) => (
                              <div key={lang.name} className="flex items-baseline justify-between font-mono text-xs text-parchment-300">
                                <span>{lang.name}</span>
                                <span className="text-parchment-400">{lang.level}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </SectionReveal>
              </div>

              {/* Main content */}
              <div className="lg:col-span-2 space-y-12">

                <SectionReveal delay={0.1}>
                  <div>
                    <h2 className="font-display text-2xl text-parchment-100 mb-4">Biography</h2>
                    <p className="font-body text-parchment-300 text-base leading-relaxed">
                      {profile.bio(counts)}
                    </p>
                    <p className="font-body text-parchment-300 text-base leading-relaxed mt-4">
                      My work has been published or accepted at AAAI 2027, IEEE/SICE SII 2027, IEEE VTC, ICISC, IEEE Access,
                      Elsevier's Natural Language Processing Journal, Nature Scientific Reports, PLoS One, and Frontiers journals.
                      I study on a merit-based, fully funded scholarship.
                    </p>
                  </div>
                </SectionReveal>

                <SectionReveal delay={0.12}>
                  <section id="research-statement" aria-labelledby="statement-heading" className="scroll-mt-28">
                    <h2 id="statement-heading" className="font-display text-2xl text-parchment-100 mb-4">Research Statement</h2>
                    <p className="text-parchment-200 text-base leading-relaxed mb-6">{profile.researchStatement.intro}</p>
                    <ol className="space-y-4 mb-6">
                      {profile.researchStatement.questions.map((item, i) => (
                        <li key={item.q} className="glass-card p-5 sm:p-6 pub-card-accent pl-6 sm:pl-7">
                          <p className="font-mono text-xs text-gold-400 tracking-widest uppercase mb-2">Open question {i + 1}</p>
                          <h3 className="font-display text-xl text-parchment-100 leading-snug mb-2">{item.q}</h3>
                          <p className="text-[15px] text-parchment-300 leading-relaxed mb-3">{item.detail}</p>
                          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                            <span className="text-parchment-400">Related work:</span>
                            {item.papers.map(id => (
                              <Link key={id} href={statementPapers[id].href} className="text-gold-400 hover:text-gold-300 hover:underline">
                                {statementPapers[id].title}
                              </Link>
                            ))}
                          </p>
                        </li>
                      ))}
                    </ol>
                    <p className="text-parchment-200 text-base leading-relaxed">{profile.researchStatement.closing}</p>
                  </section>
                </SectionReveal>

                <SectionReveal delay={0.15}>
                  <div>
                    <h2 className="font-display text-2xl text-parchment-100 mb-6">Education</h2>
                    {profile.education.map(edu => (
                      <m.div
                        key={edu.institution}
                        whileHover={{ x: 4 }}
                        className="glass-card pub-card-accent p-5 sm:p-6 pl-7 mb-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                          <div className="min-w-0">
                            <h3 className="font-display text-xl text-parchment-100">{edu.degree}</h3>
                            <p className="font-mono text-xs text-gold-400 mt-1">{edu.institution}</p>
                            <p className="font-mono text-xs text-parchment-400">{edu.location}</p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Calendar size={12} className="text-parchment-400" aria-hidden="true" />
                            <span className="font-mono text-xs text-parchment-300">{edu.period}</span>
                            {edu.current && (
                              <span className="font-mono text-xs bg-green-900/30 text-green-400 border border-green-700/30 px-2 py-0.5 rounded-sm">
                                Current
                              </span>
                            )}
                          </div>
                        </div>
                        <ul className="space-y-1.5 mb-4">
                          {edu.details.map((d, i) => (
                            <li key={i} className="flex items-start gap-2 text-parchment-300">
                              <div className="w-1 h-1 rounded-full bg-gold-400 mt-1.5 flex-shrink-0" aria-hidden="true" />
                              <span className="font-body text-sm">{d}</span>
                            </li>
                          ))}
                        </ul>
                        {edu.thesisInterest && (
                          <div className="p-3 bg-gold-500/5 border border-gold-500/10 rounded-sm">
                            <p className="font-mono text-xs text-gold-400 uppercase tracking-widest mb-1">Thesis Interest</p>
                            <p className="font-body text-sm text-parchment-200">{edu.thesisInterest}</p>
                          </div>
                        )}
                      </m.div>
                    ))}
                  </div>
                </SectionReveal>

                <SectionReveal delay={0.2}>
                  <div>
                    <h2 className="font-display text-2xl text-parchment-100 mb-6">Research &amp; Professional Experience</h2>
                    {profile.experience.map(exp => (
                      <m.div
                        key={`${exp.role}-${exp.institution}`}
                        whileHover={{ x: 4 }}
                        className="glass-card pub-card-accent p-5 sm:p-6 pl-7 mb-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                          <div className="min-w-0">
                            <h3 className="font-display text-xl text-parchment-100">{exp.role}</h3>
                            <p className="font-mono text-xs text-gold-400 mt-1">{exp.institution}</p>
                            {exp.location && <p className="font-mono text-xs text-parchment-400">{exp.location}</p>}
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Calendar size={12} className="text-parchment-400" aria-hidden="true" />
                            <span className="font-mono text-xs text-parchment-300">{exp.period}</span>
                          </div>
                        </div>
                        <ul className="space-y-2">
                          {exp.bullets.map((b, i) => (
                            <li key={i} className="flex items-start gap-2 text-parchment-300">
                              <div className="w-1 h-1 rounded-full bg-gold-400 mt-1.5 flex-shrink-0" aria-hidden="true" />
                              <span className="font-body text-sm leading-relaxed">{b}</span>
                            </li>
                          ))}
                        </ul>
                      </m.div>
                    ))}
                  </div>
                </SectionReveal>

                {profile.funding && (
                  <SectionReveal delay={0.21}>
                    <div>
                      <h2 className="font-display text-2xl text-parchment-100 mb-6">Funded Research</h2>
                      <div className="space-y-4">
                        {profile.funding.map((f) => (
                          <div key={f.grantId} className="glass-card pub-card-accent p-5 pl-7">
                            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                              <h3 className="font-display text-lg text-parchment-100">{f.funder}</h3>
                              <span className="font-mono text-xs text-gold-400 border border-gold-500/25 px-2 py-0.5 rounded-sm">
                                Grant {f.grantId} · {f.year}
                              </span>
                            </div>
                            <p className="font-body text-sm text-parchment-300 leading-relaxed mb-3">{f.description}</p>
                            {f.publicationIds?.length > 0 && (
                              <div className="flex flex-wrap gap-3">
                                {f.publicationIds.map(id => (
                                  <Link key={id} href={fundedPapers[id].href} className="font-mono text-xs text-gold-400 hover:underline">
                                    {fundedPapers[id].title} →
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </SectionReveal>
                )}

                <SectionReveal delay={0.22}>
                  <div>
                    <h2 className="font-display text-2xl text-parchment-100 mb-6">Methods &amp; Expertise</h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {profile.expertise.map((item, i) => (
                        <div key={i} className="glass-card p-5 border border-gold-500/10">
                          <h3 className="font-mono text-xs text-gold-400 uppercase tracking-widest mb-2">{item.title}</h3>
                          <p className="font-body text-sm text-parchment-300 leading-relaxed">{item.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </SectionReveal>

                {profile.skills && (
                  <SectionReveal delay={0.24}>
                    <div>
                      <h2 className="font-display text-2xl text-parchment-100 mb-6 flex items-center gap-2">
                        <Wrench size={18} className="text-gold-400" aria-hidden="true" /> Technical Skills
                      </h2>
                      <div className="glass-card p-5 sm:p-6 space-y-4 border border-gold-500/10">
                        {profile.skills.map((cat) => (
                          <div key={cat.group} className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4 border-b border-noir-600/50 last:border-b-0 pb-3 last:pb-0">
                            <h3 className="font-mono text-xs text-gold-400 uppercase tracking-wider sm:w-48 flex-shrink-0">
                              {cat.group}
                            </h3>
                            <div className="flex flex-wrap gap-1.5">
                              {cat.items.map(skill => (
                                <span key={skill} className="tag-badge">{skill}</span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </SectionReveal>
                )}

                <SectionReveal delay={0.25}>
                  <div>
                    <h2 className="font-display text-2xl text-parchment-100 mb-6">Awards &amp; Honors</h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {profile.awards.map((award, i) => (
                        <m.div
                          key={award.title}
                          initial={{ opacity: 0, scale: 0.95 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: Math.min(i, 5) * 0.06 }}
                          whileHover={{ y: -2 }}
                          className="glass-card p-5"
                        >
                          <div className="flex items-start gap-3">
                            <Award size={16} className="text-gold-400 mt-0.5 flex-shrink-0" aria-hidden="true" />
                            <div className="min-w-0">
                              <h3 className="font-display text-base text-parchment-100 leading-snug mb-1">{award.title}</h3>
                              <p className="font-mono text-xs text-gold-400/90">{award.issuer}</p>
                              <p className="font-body text-xs text-parchment-300/90 mt-2 leading-relaxed">{award.description}</p>
                              <p className="font-mono text-xs text-parchment-400/80 mt-2">{award.year}</p>
                            </div>
                          </div>
                        </m.div>
                      ))}
                    </div>
                    {profile.certifications?.length > 0 && (
                      <div className="mt-6 pt-5 border-t border-gold-500/10">
                        <h3 className="font-mono text-xs text-parchment-400 uppercase tracking-widest mb-3">Coursework Certifications</h3>
                        <ul className="space-y-1.5">
                          {profile.certifications.map((cert) => (
                            <li key={cert.title} className="font-body text-sm text-parchment-300">
                              <span className="text-parchment-200">{cert.title}</span> — {cert.issuer} ({cert.year})
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </SectionReveal>

                {profile.volunteer && (
                  <SectionReveal delay={0.27}>
                    <div>
                      <h2 className="font-display text-2xl text-parchment-100 mb-6 flex items-center gap-2">
                        <HeartHandshake size={18} className="text-gold-400" aria-hidden="true" /> Community &amp; Volunteering
                      </h2>
                      {profile.volunteer.map((v) => (
                        <div key={v.institution} className="glass-card pub-card-accent p-5 pl-7">
                          <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                            <div>
                              <h3 className="font-display text-lg text-parchment-100">{v.role}</h3>
                              <p className="font-mono text-xs text-gold-400 mt-1">{v.institution}</p>
                            </div>
                            <span className="font-mono text-xs text-parchment-300">{v.period}</span>
                          </div>
                          <ul className="space-y-1.5">
                            {v.bullets.map((b, i) => (
                              <li key={i} className="flex items-start gap-2 text-parchment-300">
                                <div className="w-1 h-1 rounded-full bg-gold-400 mt-1.5 flex-shrink-0" aria-hidden="true" />
                                <span className="font-body text-sm leading-relaxed">{b}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </SectionReveal>
                )}

              </div>
            </div>
          </div>
        </div>
      </PageTransition>
    </>
  )
}
