import '../styles/globals.css'
import Head from 'next/head'
import { useEffect } from 'react'
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import { Cormorant_Garamond, Source_Serif_4, JetBrains_Mono } from 'next/font/google'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ExploreNext from '../components/ExploreNext'
import ParticleField from '../components/ParticleField'
import CursorEffects from '../components/CursorEffects'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-cormorant',
})

const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-source',
})

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  display: 'swap',
  variable: '--font-jetbrains',
})

export default function App({ Component, pageProps, router }) {
  useEffect(() => {
    const classes = [cormorant.variable, sourceSerif.variable, jetbrains.variable]
    document.documentElement.classList.add(...classes)
    return () => document.documentElement.classList.remove(...classes)
  }, [])

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Head>
      <div className={`${cormorant.variable} ${sourceSerif.variable} ${jetbrains.variable} font-body`}>
        <LazyMotion features={domAnimation} strict>
          <MotionConfig reducedMotion="user">
            <a href="#main" className="skip-link">Skip to main content</a>

            <ParticleField />
            <CursorEffects />
            <Navbar />
            <main id="main" tabIndex={-1}>
              <AnimatePresence mode="wait" initial={false}>
                <Component key={router.pathname} {...pageProps} />
              </AnimatePresence>
              {router.pathname !== '/' && (
                <ExploreNext current={router.pathname} counts={pageProps.counts} />
              )}
            </main>
            <Footer />
          </MotionConfig>
        </LazyMotion>
      </div>
      <Analytics />
      <SpeedInsights />
    </>
  )
}
