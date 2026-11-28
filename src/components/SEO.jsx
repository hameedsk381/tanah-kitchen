import { useLayoutEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { useLocation } from 'react-router-dom'
import { getPageSeo } from '../../shared/siteSeo.js'

export default function SEO() {
  const { pathname } = useLocation()
  const page = getPageSeo(pathname)

  useLayoutEffect(() => {
    // React 19 hoists Helmet tags. Remove the static copies after mounting.
    document.head.querySelectorAll('[data-initial-seo]').forEach((element) => element.remove())
  }, [])

  return (
    <>
      <Helmet>
        <title>{page.title}</title>
        <meta name="robots" content={page.robots} />
        {page.description && <meta name="description" content={page.description} />}
        {page.canonical && <link rel="canonical" href={page.canonical} />}
        {page.canonical && <meta property="og:site_name" content="Tanah Kitchen & Bar" />}
        {page.canonical && <meta property="og:type" content="website" />}
        {page.canonical && <meta property="og:locale" content="en_IN" />}
        {page.canonical && <meta property="og:title" content={page.title} />}
        {page.canonical && <meta property="og:description" content={page.description} />}
        {page.canonical && <meta property="og:url" content={page.canonical} />}
        {page.canonical && <meta property="og:image" content={page.image} />}
        {page.canonical && <meta name="twitter:card" content="summary_large_image" />}
        {page.canonical && <meta name="twitter:title" content={page.title} />}
        {page.canonical && <meta name="twitter:description" content={page.description} />}
        {page.canonical && <meta name="twitter:image" content={page.image} />}
      </Helmet>
      {page.schema && <script type="application/ld+json">{JSON.stringify(page.schema)}</script>}
    </>
  )
}
