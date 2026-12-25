'use client'
import { useState, type FormEvent } from 'react'
import { Github, Linkedin, Mail, Send } from 'lucide-react'
import { personalInfo } from '@/lib/data'
import Reveal from './Reveal'
import { BTN_PRIMARY, BTN_SECONDARY, SECTION } from '@/lib/ui'

const MAX = 300

export default function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  // No backend: open the visitor's mail app with the message filled in.
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const subject = encodeURIComponent(`Hello from ${name || 'your portfolio'}`)
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`)
    window.location.href = `mailto:${personalInfo.email}?subject=${subject}&body=${body}`
  }

  const field =
    'h-11 w-full rounded-[10px] border border-line bg-raised px-4 text-base text-fg outline-none md:text-[15px] touch:text-base transition-colors duration-150 ease-out placeholder:text-fg-3 focus:border-action/70'

  return (
    <section id="contact" className={`${SECTION} min-h-screen`}>
      {/* right half stays open: the keyboard floats there */}
      <div className="flex max-w-xl flex-col gap-10">
        <Reveal className="flex flex-col items-start gap-3">
          <span className="flex items-center gap-3 font-pixel text-base text-action"><span className="text-fg-3 tabular-nums">06</span>Contact</span>
          <h2 className="display text-[clamp(38px,12.3vw,48px)] md:text-7xl">
            <span data-perch="stand" data-perch-x="right" className="inline-block">Liked my <br className="md:hidden" />work?</span>
          </h2>
          <p className="mt-3 max-w-md short:max-w-xs text-base leading-7 text-fg-2">
            Open to full-time Generative AI and AI Engineer roles. Let&apos;s talk.
          </p>
          <a href={`mailto:${personalInfo.email}`} className="mt-1 inline-flex min-h-11 items-center gap-2 text-base text-fg underline decoration-line-strong underline-offset-4 transition-colors duration-150 ease-out hover:decoration-action">
            <Mail size={18} strokeWidth={1.5} className="text-fg-3" /> {personalInfo.email}
          </a>
          <div className="mt-1 flex flex-wrap gap-3">
            <a href={personalInfo.social.linkedin} target="_blank" rel="noopener noreferrer" className={BTN_SECONDARY}>
              <Linkedin size={16} strokeWidth={1.5} /> LinkedIn
            </a>
            <a href={personalInfo.social.github} target="_blank" rel="noopener noreferrer" className={BTN_SECONDARY}>
              <Github size={16} strokeWidth={1.5} /> GitHub
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <form onSubmit={onSubmit} className="flex flex-col gap-5 rounded-2xl card bg-surface/95 p-6 backdrop-blur-md">
            <label className="flex flex-col gap-2 text-sm text-fg-2">
              Name
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className={field} />
            </label>
            <label className="flex flex-col gap-2 text-sm text-fg-2">
              Email
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={field} />
            </label>
            <label className="flex flex-col gap-2 text-sm text-fg-2">
              Message
              <textarea
                required
                rows={5}
                maxLength={MAX}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about your project"
                className={`${field} h-auto resize-none py-3 leading-6`}
              />
              <span className="self-end font-mono text-xs text-fg-3 tabular-nums">
                {message.length} / {MAX}
              </span>
            </label>
            <button type="submit" className={`${BTN_PRIMARY} cursor-pointer`}>
              Send <Send size={16} strokeWidth={1.5} />
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
