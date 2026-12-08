'use client'
import { useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { motion, useInView } from 'framer-motion'
import CharReveal from '@/components/atoms/CharReveal'
import SectionReveal from '@/components/atoms/SectionReveal'
import s from './Team.module.sass'

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || 'https://admin.lucia.school'

function mediaUrl(media) {
  if (!media) return null
  const url = typeof media === 'string' ? media : media.url || media.formats?.large?.url || media.formats?.medium?.url || media.formats?.small?.url
  if (!url) return null
  return url.startsWith('http') || (url.startsWith('/') && !url.startsWith('/uploads')) ? url : `${STRAPI_URL}${url}`
}

const trackVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
}

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
}

// Group members by «Разделы команды». Sections without members are skipped; members
// without a section join the first section so nobody disappears from the site.
function groupBySection(members, sections) {
  if (!Array.isArray(sections) || sections.length === 0) return []
  const byId = new Map(members.map((m) => [m.documentId, m]))
  const used = new Set()
  const groups = sections
    .map((section) => {
      const items = (section.members || [])
        .map((ref) => byId.get(ref.documentId))
        .filter(Boolean)
        .sort((a, b) => members.indexOf(a) - members.indexOf(b))
      items.forEach((m) => used.add(m.documentId))
      return { key: section.documentId || section.id || section.title, title: section.title, items }
    })
    .filter((g) => g.title)
  if (!groups.some((g) => g.items.length > 0)) return []
  const rest = members.filter((m) => !used.has(m.documentId))
  const target = groups.find((g) => g.items.length > 0)
  target.items = [...target.items, ...rest].sort((a, b) => members.indexOf(a) - members.indexOf(b))
  return groups.filter((g) => g.items.length > 0)
}

export default function Team({ data, team: teamMembers, teamSections } = {}) {
  const title = data?.title || 'Наша команда'
  const subtitle = data?.subtitle || 'Специалисты, которым доверяют'

  const members = (teamMembers || []).map(m => ({
    id: m.id || m.documentId,
    documentId: m.documentId,
    name: m.name,
    role: m.role,
    bio: m.bio,
    specialization: m.specialization,
    photo: mediaUrl(m.photo),
  }))

  const groups = useMemo(() => groupBySection(members, teamSections), [teamMembers, teamSections]) // eslint-disable-line react-hooks/exhaustive-deps
  const [activeKey, setActiveKey] = useState(null)
  const activeGroup = groups.find((g) => g.key === activeKey) || groups[0]
  const visibleMembers = activeGroup ? activeGroup.items : members

  const trackRef = useRef(null)
  const trackInView = useInView(trackRef, { once: true, amount: 0.1 })

  if (!members.length) return null

  return (
    <SectionReveal className={s.section} id="team">
      <div className={s.inner}>
        <div className={s.header}>
          <CharReveal as="h2" className={s.title}>{title}</CharReveal>
          <p className={s.subtitle}>{subtitle}</p>
        </div>

        {groups.length > 0 && (
          <div className={s.tabs} role="tablist" aria-label="Разделы команды">
            {groups.map((group) => (
              <button
                key={group.key}
                type="button"
                role="tab"
                aria-selected={group === activeGroup}
                className={`${s.tab} ${group === activeGroup ? s.tabActive : ''}`}
                onClick={() => {
                  setActiveKey(group.key)
                  trackRef.current?.scrollTo({ left: 0, behavior: 'smooth' })
                }}
              >
                {group.title}
              </button>
            ))}
          </div>
        )}

        <motion.div
          ref={trackRef}
          className={s.track}
          variants={trackVariants}
          initial="hidden"
          animate={trackInView ? 'visible' : 'hidden'}
        >
          {visibleMembers.map((member, i) => (
            <motion.div
              className={s.card}
              key={member.id || i}
              variants={cardVariants}
            >
              <div className={s.cardPhotoWrap}>
                {member.photo ? (
                  <Image
                    src={member.photo}
                    alt={member.name}
                    className={s.cardPhoto}
                    width={420}
                    height={520}
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, 25vw"
                  />
                ) : (
                  <div className={s.cardPhotoPlaceholder}>
                    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                      <circle cx="24" cy="18" r="10" stroke="currentColor" strokeWidth="2" />
                      <path d="M6 44c0-9.941 8.059-18 18-18s18 8.059 18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </div>
                )}
                <div className={s.cardOverlay} />
              </div>

              <div className={s.cardBody}>
                <h3 className={s.cardName}>{member.name}</h3>
                <span className={s.cardRole}>{member.role}</span>
                {member.specialization && (
                  <span className={s.cardSpec}>{member.specialization}</span>
                )}
                {member.bio && (
                  <p className={s.cardBio}>{member.bio}</p>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Decorative element */}
      <div className={s.decor} aria-hidden="true" />
    </SectionReveal>
  )
}
