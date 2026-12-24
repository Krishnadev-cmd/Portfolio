import Hero from '@/components/Hero'
import Impact from '@/components/Impact'
import Projects from '@/components/Projects'
import Marquee from '@/components/Marquee'
import Experience from '@/components/Experience'
import TechStack from '@/components/TechStack'
import Education from '@/components/Education'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Impact />
        <Projects />
        <Marquee />
        <Experience />
        <TechStack />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
