'use client'
import { useState, type FormEvent } from 'react'
import { Github, Linkedin, Mail, Send } from 'lucide-react'
import { personalInfo } from '@/lib/data'
import Reveal from './Reveal'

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
    'w-full rounded-sm border border-white/10 bg-white/[0.04] px-4 py-3 text-sm outline-none transition-colors placeholder:text-[var(--foreground)]/30 focus:border-[var(--action)]'

  return (
    <section id="contact" className="mx-auto min-h-screen max-w-[var(--page-width)] px-4 py-24 sm:px-6">
      {/* right half stays open: the keyboard floats there */}
      <div className="flex max-w-xl flex-col gap-10">
        <Reveal className="flex flex-col items-start gap-5 text-left">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--action)] sm:text-sm">Contact</span>
          <h2 className="text-4xl font-bold sm:text-6xl">
            <span data-perch="stand" className="inline-block">Liked my work?</span>
          </h2>
          <p className="max-w-md text-[var(--foreground)]/70">
            I&apos;m open to new roles and interesting projects. Whether you want to hire me or just say hi, my inbox is always open.
          </p>
          <a href={`mailto:${personalInfo.email}`} className="inline-flex items-center gap-2 text-lg font-medium text-[var(--action)] hover:underline">
            <Mail size={20} /> {personalInfo.email}
          </a>
          <div className="flex gap-3">
            <a
              href={personalInfo.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-sm border border-white/10 px-4 py-2 text-sm transition-colors hover:border-[var(--action)] hover:text-[var(--action)]"
            >
              <Linkedin size={18} /> LinkedIn
            </a>
            <a
              href={personalInfo.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-sm border border-white/10 px-4 py-2 text-sm transition-colors hover:border-[var(--action)] hover:text-[var(--action)]"
            >
              <Github size={18} /> GitHub
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <form onSubmit={onSubmit} className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#1d1b1a]/85 p-6 backdrop-blur-md">
            <label className="flex flex-col gap-1.5 text-sm">
              Name
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className={field} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm">
              E-mail
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={field} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm">
              Message
              <textarea
                required
                rows={5}
                maxLength={MAX}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about your project..."
                className={`${field} resize-none`}
              />
              <span className="self-end text-xs tabular-nums text-[var(--foreground)]/40">
                {message.length} / {MAX}
              </span>
            </label>
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm bg-[var(--action)] px-4 py-2.5 text-sm font-medium text-[var(--background)] transition-colors hover:bg-[var(--action)]/80"
            >
              Send <Send size={16} />
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
