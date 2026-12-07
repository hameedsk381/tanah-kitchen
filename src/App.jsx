import { lazy, Suspense } from 'react'
import { BrowserRouter as Router, Link, Routes, Route, Outlet } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { MenuProvider } from './context/MenuContext'
import { SiteContentProvider } from './context/SiteContentContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import FloatingActionBar from './components/FloatingActionBar'
import SEO from './components/SEO'
import MetaPixelPageView from './components/MetaPixelPageView'
import { isFestiveSeason } from './utils/season'

// Primary pages
import Home from './pages/Home'
import AboutUs from './pages/AboutUs'
import Menu from './pages/Menu'
import Gallery from './pages/Gallery'
import Book from './pages/Book'
import Packages from './pages/Packages'
import Contact from './pages/Contact'

// Secondary lazy routes
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const TermsAndConditions = lazy(() => import('./pages/TermsAndConditions'))
const AdminMenu = lazy(() => import('./pages/AdminMenu'))
const ChristmasEffects = lazy(() => import('./components/ChristmasEffects'))

// Lightweight luxury loading spinner
function PageLoader() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#FAF8F5] gap-4">
      <div className="w-10 h-10 border-2 border-[#5E332E]/20 border-t-[#5E332E] rounded-full animate-spin" />
      <span className="text-xs uppercase tracking-[0.25em] font-bold text-[#5E332E]/70 font-body">
        Loading Sanctuary...
      </span>
    </div>
  )
}

function NotFound() {
  return (
    <main className="flex-grow px-6 pb-16 pt-44 text-center">
      <h1 className="font-display text-4xl">Page not found</h1>
      <p className="my-6">Find our menu, book a table, or get directions to Tanah.</p>
      <nav aria-label="Restaurant links" className="flex flex-wrap justify-center gap-6">
        <Link to="/menu" className="underline">Menu</Link>
        <Link to="/book" className="underline">Book a table</Link>
        <Link to="/contact" className="underline">Contact</Link>
      </nav>
    </main>
  )
}

function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
      <FloatingActionBar />
      {isFestiveSeason() && (
        <Suspense fallback={null}>
          <ChristmasEffects />
        </Suspense>
      )}
    </>
  )
}

function App() {
  return (
    <HelmetProvider>
      <SiteContentProvider>
        <MenuProvider>
          <Router>
            <SEO />
            <MetaPixelPageView />
            <div className="flex flex-col min-h-screen bg-bg-primary text-text-dark">
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/admin" element={<AdminMenu />} />
                  <Route path="/admin/menu" element={<AdminMenu />} />
                  <Route path="/menu-manager" element={<AdminMenu />} />
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/about" element={<AboutUs />} />
                    <Route path="/menu" element={<Menu />} />
                    <Route path="/gallery" element={<Gallery />} />
                    <Route path="/book" element={<Book />} />
                    <Route path="/packages" element={<Packages />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                    <Route path="/privacy" element={<PrivacyPolicy />} />
                    <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
                    <Route path="/terms" element={<TermsAndConditions />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </Suspense>
            </div>
          </Router>
        </MenuProvider>
      </SiteContentProvider>
    </HelmetProvider>
  )
}

export default App
