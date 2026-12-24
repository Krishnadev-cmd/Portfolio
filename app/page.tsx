import KeyboardScene from '@/components/KeyboardScene'
import Hero from '@/components/Hero'
import TechStack from '@/components/TechStack'
import Projects from '@/components/Projects'
import Marquee from '@/components/Marquee'
import Impact from '@/components/Impact'
import Experience from '@/components/Experience'
import Education from '@/components/Education'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'

export default function Home() {
  return (
    <>
      {/* 3D keyboard, fixed behind everything; it moves as these sections scroll in */}
      <KeyboardScene />
      <div className="relative z-10">
        <main>
          <Hero />
          <TechStack />
          <Projects />
          {/* while this block is on screen the keyboard sits small in the top right */}
          <div id="about">
            <Marquee />
            <Impact />
            <Experience />
            <Education />
          </div>
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  )
}
