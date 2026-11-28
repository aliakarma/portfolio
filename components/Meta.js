import Head from 'next/head'
import { useRouter } from 'next/router'
import { SITE_NAME, SITE_URL, OG_IMAGE_URL } from '../data/site'
import { profile } from '../data/profile'
import { jsonLd } from '../lib/jsonld'
import { PAGES } from '../data/nav'

/* Per-page share image drawn by scripts/generate_og.js (public/og/pages/<name>.png).
   Pages outside data/nav.js (e.g. 404) keep the site-wide image. */
const ogImageFor = (path) => {
  const page = PAGES.find(p => p.href === path)
  if (!page) return OG_IMAGE_URL
  return `${SITE_URL}/og/pages/${path === '/' ? 'home' : path.replace(/\//g, '')}.png`
}

export default function Meta({
  title,
  description,
  image,
  type = 'website',
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
}) {
  const router = useRouter()

  const asPath = (router?.asPath || '/').split('?')[0].split('#')[0]
  const canonicalPath = asPath === '/' ? '/' : (asPath.endsWith('/') ? asPath : `${asPath}/`)
  const canonical = `${SITE_URL}${canonicalPath}`
  const ogImage = image || ogImageFor(canonicalPath)
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`

  /* BreadcrumbList structured data for subpages — helps Google render
     breadcrumb trails in search results */
  const breadcrumbs = canonicalPath !== '/' && {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: title, item: canonical },
    ],
  }

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="author" content={profile.name} />
      <meta name="creator" content={profile.name} />
      <meta name="publisher" content={profile.name} />
      <meta name="application-name" content={SITE_NAME} />
      <meta name="apple-mobile-web-app-title" content={SITE_NAME} />
      <meta name="robots" content={robots} />
      <meta name="googlebot" content={robots} />
      <meta name="bingbot" content={robots} />
      <link rel="canonical" href={canonical} />

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:type" content={type} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={`${profile.name}, ${profile.headline}`} />
      <meta property="og:site_name" content={SITE_NAME} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:image:alt" content={`${profile.name}, ${profile.headline}`} />

      {breadcrumbs && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbs) }}
        />
      )}
    </Head>
  )
}
