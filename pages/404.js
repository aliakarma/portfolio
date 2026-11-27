import Link from 'next/link'
import { m } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import Meta from '../components/Meta'
import { siteCounts } from '../lib/content'

/* Counts feed the "Keep exploring" cards that _app.js renders below. */
export async function getStaticProps() {
  return { props: { counts: siteCounts() } }
}

export default function NotFound() {
  return (
    <>
      <Meta
        title="404"
        description="Page not found."
        robots="noindex, follow"
      />
      <div className="min-h-[70vh] flex items-center justify-center px-6 pt-28">
        <div className="text-center">
          <m.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <p
              className="font-display font-light text-gold-500/15 leading-none select-none"
              aria-hidden="true"
              style={{ fontSize: 'clamp(6rem, 25vw, 12rem)' }}
            >
              404
            </p>
            <h1 className="font-display text-3xl text-parchment-100 -mt-4 sm:-mt-8 mb-4">
              Page Not Found
            </h1>
            <p className="font-body text-parchment-300 mb-8">
              This page does not exist. Try one of the sections below.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gold-500 text-noir-900 font-mono text-xs tracking-widest uppercase font-bold hover:bg-gold-400 transition-all min-h-[44px]"
            >
              <ArrowLeft size={14} aria-hidden="true" /> Return Home
            </Link>
          </m.div>
        </div>
      </div>
    </>
  )
}
