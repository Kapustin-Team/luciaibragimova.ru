'use client'
import { useRef } from 'react'
import Image from 'next/image'
import { motion, useScroll, useTransform, useInView } from 'framer-motion'
import CharReveal from '@/components/atoms/CharReveal'
import s from './About.module.sass'

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || 'https://admin.lucia.school'
const MotionImage = motion.create(Image)

function mediaUrl(media) {
  if (!media) return null
  const url = typeof media === 'string' ? media : media.url || media.formats?.large?.url || media.formats?.medium?.url || media.formats?.small?.url
  if (!url) return null
  return url.startsWith('http') || (url.startsWith('/') && !url.startsWith('/uploads')) ? url : `${STRAPI_URL}${url}`
}

const DEFAULT_TITLE = 'Руководитель Психологической Студии Ибрагимова Люция Равилевна'
const DEFAULT_SUBTITLE = 'Помогаю семьям вернуть близость и доверие'
const DEFAULT_HIGHLIGHTS_TITLE = 'Запросы, с которыми работает:'

const DEFAULT_DESCRIPTION = `Люция Ибрагимова — педагог и психолог, детский и семейный психолог с 25-летним стажем, специалист по возрастным кризисам и работе с трудными подростками, тренер-консультант по восстановлению детско-родительских отношений.
Создатель и бессменный руководитель Центра для трудных, педагогически запущенных подростков «Время Первых».`

const DEFAULT_HIGHLIGHTS = [
  'Жизненные кризисы',
  'Эмоциональные кризисы (тревога, депрессия, страхи)',
  'Возрастные кризисы (детские, подростковые и взрослые)',
  'Семейные кризисы',
  'Проблемы в отношениях между супругами',
  'Проблемы детей и подростков',
  'Разрешение семейных конфликтов',
  'Улучшение коммуникации между членами семьи',
]

const normalizeText = (t) => String(t || '').toLowerCase().replace(/[^а-яёa-z0-9]+/gi, ' ').trim()

// Strapi richtext -> paragraphs and bullet lists. Lines starting with "-", "–", "—", "•" or "*"
// become list items with check icons; any other non-empty line is its own paragraph.
function parseDescription(text, subtitle) {
  const blocks = []
  const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  for (const line of lines) {
    const bullet = line.match(/^[-–—•*]\s*(.+)$/)
    if (bullet) {
      const item = bullet[1].replace(/[;.,\s]+$/, '')
      const last = blocks[blocks.length - 1]
      if (last?.type === 'list') last.items.push(item)
      else blocks.push({ type: 'list', items: [item] })
    } else {
      blocks.push({ type: 'p', text: line })
    }
  }
  // The subtitle used to live as the first line of the description: don't show it twice.
  if (blocks[0]?.type === 'p' && subtitle && normalizeText(blocks[0].text) === normalizeText(subtitle)) {
    blocks.shift()
  }
  return blocks
}

const CheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="10" cy="10" r="10" fill="rgba(116,76,50,0.12)" />
    <path d="M6 10l3 3 5-5" stroke="#25140C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function About({ data } = {}) {
  const label = data?.label || null
  const title = data?.title || DEFAULT_TITLE
  const subtitle = data?.subtitle || DEFAULT_SUBTITLE
  const blocks = parseDescription(data?.description || DEFAULT_DESCRIPTION, subtitle)
  const highlightsTitle = data?.highlightsTitle || DEFAULT_HIGHLIGHTS_TITLE
  const highlights = data?.highlights?.length ? data.highlights.map((h) => String(h).trim()) : DEFAULT_HIGHLIGHTS
  const imageUrl = mediaUrl(data?.image) || '/lucia-new.webp'

  const imageRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: imageRef, offset: ['start end', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '-10%'])

  // Reveal: photo slide-mask from bottom, then content fades in sequentially from right
  const sectionRef = useRef(null)
  const inView = useInView(sectionRef, { once: true, margin: '0px 0px -10% 0px' })

  const fadeRight = {
    hidden: { opacity: 0, x: 30 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: 'easeOut' } },
  }

  return (
    <section ref={sectionRef} className={s.section} id="about">
      <div className={s.head}>
        {label && <p className={s.label}>{label}</p>}
        <CharReveal as="h2" className={s.heading}>
          {title}
        </CharReveal>
        {subtitle && <p className={s.subtitle}>{subtitle}</p>}
      </div>
      <div className={s.inner}>
        <motion.div
          className={s.imageWrap}
          ref={imageRef}
          initial={{ clipPath: 'inset(100% 0 0 0)' }}
          animate={inView ? { clipPath: 'inset(0 0 0 0)' } : { clipPath: 'inset(100% 0 0 0)' }}
          transition={{ duration: 0.9, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <MotionImage
            style={{ y: imgY }}
            src={imageUrl}
            alt="Люция Ибрагимова"
            className={s.photo}
            width={900}
            height={900}
            loading="lazy"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </motion.div>
        <motion.div
          className={s.textCol}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.12, delayChildren: 0.6 } },
          }}
        >
          {blocks.map((block, i) =>
            block.type === 'list' ? (
              <motion.ul key={i} className={s.list} variants={fadeRight}>
                {block.items.map((item, j) => (
                  <li key={j} className={s.listItem}>
                    <CheckIcon />
                    {item}
                  </li>
                ))}
              </motion.ul>
            ) : (
              <motion.p key={i} className={`${s.desc} ${block.text.endsWith(':') ? s.lead : ''}`} variants={fadeRight}>
                {block.text}
              </motion.p>
            )
          )}
          {highlights.length > 0 && (
            <>
              <motion.p className={`${s.desc} ${s.lead} ${s.listTitle}`} variants={fadeRight}>
                {highlightsTitle}
              </motion.p>
              <motion.ul className={s.list} variants={fadeRight}>
                {highlights.map((item, i) => (
                  <li key={i} className={s.listItem}>
                    <CheckIcon />
                    {item}
                  </li>
                ))}
              </motion.ul>
            </>
          )}
        </motion.div>
      </div>
    </section>
  )
}
