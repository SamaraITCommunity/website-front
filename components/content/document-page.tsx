import type { ReactNode } from 'react'
import { PixelMark, conversationPixels } from '../ui/pixel-mark'
import styles from './document-page.module.css'

const privacyPixels = [
  '.00000000.',
  '0112111110',
  '0222222220',
  '0.1......0',
  '0..1..00.0',
  '0.1......0',
  '.00000000.',
]

const marks = { privacy: privacyPixels, conduct: conversationPixels }

type DocumentSection = {
  id: string
  title: string
  body?: ReactNode
}

type DocumentPageProps = {
  title: string
  mark: keyof typeof marks
  sections: DocumentSection[]
  note: { title: string; link: ReactNode }
}

export function DocumentPage({ title, mark, sections, note }: DocumentPageProps) {
  return (
    <main className={styles.main}>
      <h1 className={styles.hero}><PixelMark rows={marks[mark]} className={styles.mark} height={36.4} /><span>{title}</span></h1>
      <div className={styles.layout}>
        <nav className={styles.contents} aria-labelledby="document-contents">
          <h2 id="document-contents">На этой странице</h2>
          <ul>
            {sections.map(section => (
              <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>
            ))}
          </ul>
        </nav>
        <div className={styles.sections}>
          {sections.map(section => (
            <section key={section.id} id={section.id} className={styles.section} aria-labelledby={`${section.id}-title`}>
              <h2 id={`${section.id}-title`}>{section.title}</h2>
              {section.body}
            </section>
          ))}
          <section className={styles.note}>
            <h2>{note.title}</h2>
            {note.link}
          </section>
        </div>
      </div>
    </main>
  )
}
