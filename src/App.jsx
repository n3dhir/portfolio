import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom"
import { Suspense, lazy, useEffect } from "react"
import { trackPageview } from "./lib/ga"
import { pageTitle } from "./lib/title"
import Layout from "./components/site/Layout"

const Home = lazy(() => import("./pages/Home"))
const About = lazy(() => import("./pages/About"))
const Experience = lazy(() => import("./pages/Experience"))
const ExperienceDetails = lazy(() => import("./pages/ExperienceDetails"))
const Projects = lazy(() => import("./pages/Projects"))
const ProjectDetails = lazy(() => import("./pages/ProjectDetails"))
const Skills = lazy(() => import("./pages/Skills"))
const Education = lazy(() => import("./pages/Education"))
const Contact = lazy(() => import("./pages/Contact"))
const Resume = lazy(() => import("./pages/Resume"))
const Stack = lazy(() => import("./pages/Stack"))
const Activity = lazy(() => import("./pages/Activity"))
const NotFound = lazy(() => import("./pages/NotFound"))

function PageTracker() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = pageTitle(pathname)
    trackPageview(pathname)
  }, [pathname])
  return null
}

function RouteFallback() {
  // Minimal placeholder that preserves the page background and reserves space
  // to avoid layout shift while a lazy-loaded route chunk is fetched.
  return <div className="min-h-[60vh]" aria-hidden="true" />
}

export default function App() {
  return (
    <BrowserRouter>
      <PageTracker />
      <Layout>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/experience/:slug" element={<ExperienceDetails />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<ProjectDetails />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/education" element={<Education />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/stack" element={<Stack />} />
            <Route path="/activity" element={<Activity />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Layout>
    </BrowserRouter>
  )
}
