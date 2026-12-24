import KeyboardScene from '@/components/KeyboardScene'
import BlackHole from '@/components/BlackHole'
import Hero from '@/components/Hero'
import TechStack from '@/components/TechStack'
import Projects from '@/components/Projects'
import Impact from '@/components/Impact'
import Experience from '@/components/Experience'
import Education from '@/components/Education'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'

export default function Home() {
  return (
    <>
      {/* the black hole, then the 3D keyboard, both fixed behind everything; it moves as these sections scroll in */}
      <BlackHole />
      <KeyboardScene />
      <div className="relative z-10">
        <main>
          <Hero />
          <TechStack />
          <Projects />
          {/* while this block is on screen the keyboard sits small in the top right */}
          <div id="about">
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
