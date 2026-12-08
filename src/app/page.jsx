import { getHomepage, getDirections, getCourses, getFaqs, getReviews, getTeamMembers, getConsultationTypes, getStudioGallery, getTeamSections } from '@/lib/strapi'
import ClientHome from './ClientHome'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const [homepage, directions, courses, faqs, reviews, team, consultationTypes, studioGallery, teamSections] = await Promise.all([
    getHomepage(),
    getDirections(),
    getCourses(),
    getFaqs(),
    getReviews(),
    getTeamMembers(),
    getConsultationTypes(),
    getStudioGallery(),
    getTeamSections(),
  ])

  return (
    <ClientHome
      homepage={homepage}
      directions={directions || []}
      courses={courses || []}
      faqs={faqs || []}
      reviews={reviews || []}
      team={team || []}
      consultationTypes={consultationTypes || []}
      studioGallery={studioGallery}
      teamSections={teamSections}
    />
  )
}
