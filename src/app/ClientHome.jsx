'use client'

import { Fragment, useEffect, useState } from 'react'
import Header from '@/components/organisms/Header/Header'
import Hero from '@/components/organisms/Hero/Hero'
import Directions from '@/components/organisms/Directions/Directions'
import DirectionsGrid from '@/components/organisms/DirectionsGrid/DirectionsGrid'
import TopBanner from '@/components/organisms/TopBanner/TopBanner'
import PinkBanner from '@/components/organisms/PinkBanner/PinkBanner'
import About from '@/components/organisms/About/About'
import FeaturedCourse from '@/components/organisms/FeaturedCourse/FeaturedCourse'
import Courses from '@/components/organisms/Courses/Courses'
import Reviews from '@/components/organisms/Reviews/Reviews'
import Cta from '@/components/organisms/Cta/Cta'
import Faq from '@/components/organisms/Faq/Faq'
import TrustBlock from '@/components/organisms/TrustBlock/TrustBlock'
import Consultations from '@/components/organisms/Consultations/Consultations'
import ContactBlock from '@/components/organisms/ContactBlock/ContactBlock'
import Team from '@/components/organisms/Team/Team'
import Footer from '@/components/organisms/Footer/Footer'
import ChatWidget from '@/components/organisms/ChatWidget/ChatWidget'
import StudioGallery from '@/components/organisms/StudioGallery/StudioGallery'
import { useSiteSettings } from '@/components/SiteSettings/SiteSettings'

const STRAPI_PUBLIC_URL = process.env.NEXT_PUBLIC_STRAPI_URL || 'https://admin.lucia.school'

async function fetchPublic(path) {
  const res = await fetch(`${STRAPI_PUBLIC_URL}/api/${path}`, { cache: 'no-store' })
  if (!res.ok) throw new Error(`Public Strapi fetch failed: ${res.status} ${path}`)
  const json = await res.json()
  return json.data
}

// Hidden blocks: kept in code, removed from rendering for now
const HIDDEN_BLOCK_TYPES = new Set([
  'blocks.directions-grid',
  'blocks.directions',
  'blocks.reviews-section',
])

// Blocks shown only when the flag is enabled in Strapi «Настройки сайта»
const BLOCK_VISIBILITY_SETTING = {
  'blocks.featured-course': 'showFeaturedCourse',
  'blocks.contact-section': 'showContactForm',
}

const BLOCK_MAP = {
  'blocks.top-banner': TopBanner,
  'blocks.hero': Hero,
  'blocks.directions-grid': DirectionsGrid,
  'blocks.directions': Directions,
  'blocks.pink-banner': PinkBanner,
  'blocks.about': About,
  'blocks.featured-course': FeaturedCourse,
  'blocks.courses-catalog': Courses,
  'blocks.reviews-section': Reviews,
  'blocks.cta-section': Cta,
  'blocks.faq-section': Faq,
  'blocks.trust-block': TrustBlock,
  'blocks.consultations-section': Consultations,
  'blocks.contact-section': ContactBlock,
  'blocks.team-section': Team,
}

export default function ClientHome({ homepage, directions, courses, faqs, reviews, team, consultationTypes, studioGallery, teamSections }) {
  const settings = useSiteSettings()
  const isBlockEnabled = (type) => {
    const setting = BLOCK_VISIBILITY_SETTING[type]
    return !setting || Boolean(settings[setting])
  }
  const [homepageState, setHomepageState] = useState(homepage)
  const [directionsState, setDirectionsState] = useState(directions || [])
  const [coursesState, setCoursesState] = useState(courses || [])
  const [faqsState, setFaqsState] = useState(faqs || [])
  const [reviewsState, setReviewsState] = useState(reviews || [])
  const [teamState, setTeamState] = useState(team || [])
  const [consultationTypesState, setConsultationTypesState] = useState(consultationTypes || [])
  const [studioGalleryState, setStudioGalleryState] = useState(studioGallery || null)
  const [teamSectionsState, setTeamSectionsState] = useState(teamSections || null)

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      try {
        const [homepageData, directionsData, coursesData, faqsData, reviewsData, teamData, consultationTypesData] = await Promise.all([
          fetchPublic('homepage?populate[seo][populate]=*&populate[blocks][populate]=*'),
          fetchPublic('directions?populate=*&sort=order:asc'),
          fetchPublic('courses?populate[0]=direction&populate[1]=tariffs&populate[2]=image&populate[3]=author&sort=order:asc&pagination[pageSize]=50'),
          fetchPublic('faqs?sort=order:asc'),
          fetchPublic('reviews?populate[0]=screenshot&populate[1]=video&populate[2]=course'),
          fetchPublic('team-members?populate[0]=photo&sort=order:asc'),
          fetchPublic('consultation-types?populate=*&sort=order:asc'),
        ])

        if (cancelled) return

        if (homepageData) setHomepageState(homepageData)
        if (Array.isArray(directionsData)) setDirectionsState(directionsData)
        if (Array.isArray(coursesData)) setCoursesState(coursesData)
        if (Array.isArray(faqsData)) setFaqsState(faqsData)
        if (Array.isArray(reviewsData)) setReviewsState(reviewsData)
        if (Array.isArray(teamData)) setTeamState(teamData)
        if (Array.isArray(consultationTypesData)) setConsultationTypesState(consultationTypesData)
        if (!teamSections) {
          const sectionsData = await fetchPublic('team-sections?populate[members][fields][0]=documentId&sort=order:asc').catch(() => null)
          if (!cancelled && Array.isArray(sectionsData)) setTeamSectionsState(sectionsData)
        }
        if (!studioGallery) {
          const galleryData = await fetchPublic('studio-gallery?populate[items][populate]=image').catch(() => null)
          if (!cancelled && galleryData) setStudioGalleryState(galleryData)
        }
      } catch (error) {
        console.error('ClientHome public fallback failed', error)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  const sharedData = {
    directions: directionsState,
    courses: coursesState,
    faqs: faqsState,
    reviews: reviewsState,
    team: teamState,
    teamSections: teamSectionsState,
    consultationTypes: consultationTypesState,
  }

  // The «Более 500 семей» banner slot: banner and/or «Внутри студии» gallery,
  // each controlled by its own flag in «Настройки сайта».
  const renderPinkBannerSlot = (block, key) => (
    <Fragment key={key}>
      {settings.showPinkBanner && <PinkBanner data={block} {...sharedData} />}
      {settings.showStudioGallery && <StudioGallery data={studioGalleryState} />}
    </Fragment>
  )

  const blocks = homepageState?.blocks || []
  const hasBlocks = blocks.length > 0

  if (hasBlocks) {
    const heroBlock = blocks.find((b) => b.__component === 'blocks.hero')
    const otherBlocks = blocks.filter(
      (b) =>
        b.__component !== 'blocks.hero' &&
        b.__component !== 'blocks.top-banner' &&
        !HIDDEN_BLOCK_TYPES.has(b.__component) &&
        isBlockEnabled(b.__component)
    )

    return (
      <>
        <Header />
        <main>
          {heroBlock && <Hero data={heroBlock} {...sharedData} />}
          {otherBlocks.map((block, i) => {
            if (block.__component === 'blocks.pink-banner') {
              return renderPinkBannerSlot(block, `${block.__component}-${i}`)
            }
            const Component = BLOCK_MAP[block.__component]
            if (!Component) {
              console.warn(`Unknown homepage block: ${block.__component}`)
              return null
            }
            return <Component key={`${block.__component}-${i}`} data={block} {...sharedData} />
          })}
        </main>
        <Footer directions={directionsState} courses={coursesState} />
        <ChatWidget />
      </>
    )
  }

  return (
    <>
      <Header />
      <main>
        <Hero />
        {/* DirectionsGrid temporarily hidden — keep code for later */}
        <TrustBlock />
        {renderPinkBannerSlot(undefined, 'pink-banner-slot')}
        <About />
        {isBlockEnabled('blocks.featured-course') && <FeaturedCourse courses={coursesState} />}
        <Courses courses={coursesState} />
        {/* Reviews temporarily hidden */}
        <Cta />
        <Faq faqs={faqsState} />
        <Consultations consultationTypes={consultationTypesState} />
        <Team team={teamState} teamSections={teamSectionsState} />
        {isBlockEnabled('blocks.contact-section') && <ContactBlock />}
      </main>
      <Footer directions={directionsState} courses={coursesState} />
      <ChatWidget />
    </>
  )
}
