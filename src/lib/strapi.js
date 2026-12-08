const STRAPI_URL = process.env.STRAPI_INTERNAL_URL || process.env.NEXT_PUBLIC_STRAPI_URL || 'https://admin.lucia.school'

async function fetchStrapi(path, params = {}) {
  const url = new URL(`/api${path}`, STRAPI_URL)

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, String(value))
  })

  try {
    const fullUrl = url.toString()
    console.log(`[strapi] fetching: ${fullUrl}`)
    const res = await fetch(fullUrl, {
      cache: 'no-store',
    })

    if (!res.ok) {
      console.error(`[strapi] error: ${res.status} ${path} ${url.search}`)
      return null
    }

    const json = await res.json()
    console.log(`[strapi] ok: ${path} → ${Array.isArray(json.data) ? json.data.length + ' items' : json.data ? 'object' : 'null'}`)
    return json.data
  } catch (e) {
    console.error(`[strapi] exception: ${path}`, e.message)
    return null
  }
}

// === API Functions ===

export async function getHomepage() {
  return fetchStrapi('/homepage', {
    'populate[seo][populate]': '*',
    'populate[blocks][populate]': '*',
  })
}

export async function getConsultationTypes() {
  return fetchStrapi('/consultation-types', {
    'populate': '*',
    'sort': 'order:asc',
  })
}

export async function getDirections() {
  return fetchStrapi('/directions', {
    'populate': '*',
    'sort': 'order:asc',
  })
}

export async function getCourses() {
  return fetchStrapi('/courses', {
    'populate[0]': 'direction',
    'populate[1]': 'tariffs',
    'populate[2]': 'image',
    'populate[3]': 'author',
    'sort': 'order:asc',
    'pagination[pageSize]': '50',
  })
}

export async function getCourseBySlug(slug) {
  const data = await fetchStrapi('/courses', {
    'filters[slug][$eq]': slug,
    'populate[0]': 'direction',
    'populate[1]': 'targetAudience.image',
    'populate[2]': 'results',
    'populate[3]': 'modules',
    'populate[4]': 'tariffs',
    'populate[5]': 'faqs',
    'populate[6]': 'reviews.screenshot',
    'populate[7]': 'reviews.video',
    'populate[8]': 'relatedCourses',
    'populate[9]': 'author',
    'populate[10]': 'image',
    'populate[11]': 'teachers.photo',
    'populate[12]': 'resultsImage',
    'populate[13]': 'methods',
    'populate[14]': 'limitations',
  })
  return data?.[0] || null
}

export async function getFaqs() {
  return fetchStrapi('/faqs', {
    'sort': 'order:asc',
  })
}

export async function getReviews() {
  return fetchStrapi('/reviews', {
    'populate[0]': 'screenshot',
    'populate[1]': 'video',
    'populate[2]': 'course',
  })
}

// «Разделы команды» with their members' ids. Returns null until the Strapi type exists:
// the team block then falls back to one ungrouped carousel.
export async function getTeamSections() {
  return fetchStrapi('/team-sections', {
    'populate[members][fields][0]': 'documentId',
    'sort': 'order:asc',
  })
}

export async function getTeamMembers() {
  return fetchStrapi('/team-members', {
    'populate[0]': 'photo',
    'sort': 'order:asc',
  })
}

export async function getSiteSettings() {
  return fetchStrapi('/site-setting')
}

export async function getLegalDocuments() {
  return fetchStrapi('/legal-documents', {
    'fields[0]': 'title',
    'fields[1]': 'slug',
    'fields[2]': 'showInFooter',
    'fields[3]': 'order',
    'sort': 'order:asc',
  })
}

// Returns { doc, available }: available=false means Strapi did not answer,
// doc=null with available=true means the document is unpublished or absent.
export async function getLegalDocument(slug) {
  const data = await fetchStrapi('/legal-documents', {
    'filters[slug][$eq]': slug,
    'populate[0]': 'file',
  })
  return { doc: data?.[0] || null, available: Array.isArray(data) }
}

export async function getStudioGallery() {
  return fetchStrapi('/studio-gallery', {
    'populate[items][populate]': 'image',
  })
}

export { STRAPI_URL }
