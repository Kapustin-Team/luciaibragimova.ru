'use client'
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { FaVideo, FaUsers, FaChild, FaHeart } from 'react-icons/fa'
import CharReveal from '@/components/atoms/CharReveal'
import SectionReveal from '@/components/atoms/SectionReveal'
import s from './Consultations.module.sass'
import { useSiteSettings } from '@/components/SiteSettings/SiteSettings'
import { resolvePhone } from '@/lib/siteDefaults'

const ICON_MAP = {
  video: <FaVideo size={24} />,
  users: <FaUsers size={24} />,
  child: <FaChild size={24} />,
  heart: <FaHeart size={24} />,
}

const FALLBACK_CONSULTATIONS = [
  {
    icon: 'video',
    title: 'Индивидуальная консультация',
    desc: 'Разбор вашей ситуации один на один с Люцией. Подходит, если нужен персональный подход к конкретной проблеме.',
    duration: '60 мин',
    format: 'Онлайн / Zoom',
  },
  {
    icon: 'users',
    title: 'Семейная консультация',
    desc: 'Работа с парой или всей семьёй. Помогает наладить коммуникацию и найти общий язык между поколениями.',
    duration: '90 мин',
    format: 'Онлайн / Zoom',
  },
  {
    icon: 'child',
    title: 'Консультация по подросткам',
    desc: 'Специализированная помощь родителям подростков. Как справиться с кризисом, агрессией и отчуждением.',
    duration: '60 мин',
    format: 'Онлайн / Zoom',
  },
  {
    icon: 'heart',
    title: 'Поддерживающая сессия',
    desc: 'Короткая сессия для тех, кто уже прошёл курс и нужна точечная поддержка по конкретному вопросу.',
    duration: '30 мин',
    format: 'Онлайн / Zoom',
  },
]

function StackCard({ item, index, total, scrollYProgress }) {
  // Each card occupies a slice of the scroll. It enters from below during its slice,
  // then stays pinned. Cards already in place scale down slightly so the new one feels
  // like it lands on top of a stack.
  const slice = 1 / (total + 0.5)
  const enterStart = index * slice
  const enterEnd = enterStart + slice

  const y = useTransform(
    scrollYProgress,
    [enterStart, enterEnd],
    ['110%', '0%']
  )
  const opacity = useTransform(
    scrollYProgress,
    [enterStart, enterStart + slice * 0.1, enterEnd],
    [0, 1, 1]
  )

  // Cards already placed shrink + drift up as later cards land on them
  const placedAt = enterEnd
  const fullyDone = 1
  const scale = useTransform(
    scrollYProgress,
    [placedAt, fullyDone],
    [1, 1 - (total - 1 - index) * 0.04]
  )
  const translateY = useTransform(
    scrollYProgress,
    [placedAt, fullyDone],
    [0, -(total - 1 - index) * 14]
  )

  return (
    <motion.div
      className={s.stackCard}
      style={{
        y,
        opacity,
        scale,
        translateY,
        zIndex: index + 1,
      }}
    >
      <div className={s.iconWrap}>{ICON_MAP[item.icon] || ICON_MAP.heart}</div>
      <h3 className={s.cardTitle}>{item.title}</h3>
      <p className={s.cardDesc}>{item.desc}</p>
      <div className={s.meta}>
        <span className={s.metaItem}>{item.duration}</span>
        <span className={s.metaDot}>·</span>
        <span className={s.metaItem}>{item.format}</span>
      </div>
    </motion.div>
  )
}

export default function Consultations({ data, consultationTypes } = {}) {
  const settings = useSiteSettings()
  const phone = resolvePhone(settings)
  const title = data?.title || 'Консультации'
  const subtitle = data?.subtitle || 'Индивидуальный подход к вашей ситуации'

  const items = consultationTypes?.length
    ? consultationTypes.map((ct) => ({
        icon: ct.icon || 'heart',
        title: ct.title || ct.name,
        desc: ct.description,
        duration: ct.duration,
        format: ct.format || 'Онлайн / Zoom',
      }))
    : FALLBACK_CONSULTATIONS

  const wrapperRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  })

  return (
    <SectionReveal className={s.section} id="consultations">
      <div className={s.scrollWrapper} ref={wrapperRef} style={{ height: `${(items.length + 1) * 100}vh` }}>
        <div className={s.sticky}>
          <div className={s.inner}>
            <div className={s.header}>
              <CharReveal as="h2" className={s.title}>{title}</CharReveal>
              <p className={s.subtitle}>{subtitle}</p>
            </div>
            {settings.showConsultationsButton && (
              <div className={s.cta}>
                <a href="#contact" className={s.btn}>Записаться на консультацию</a>
              </div>
            )}
            <div className={s.stack}>
              {items.map((item, i) => (
                <StackCard
                  key={item.title}
                  item={item}
                  index={i}
                  total={items.length}
                  scrollYProgress={scrollYProgress}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className={s.contactCta}>
        <a href={phone.href} className={s.btn}>Связаться с нами</a>
      </div>
    </SectionReveal>
  )
}
