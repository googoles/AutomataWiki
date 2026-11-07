import type { Article, CategoryId, RouteState } from "./content/types"

export function parseHashRoute(hash: string): RouteState {
  const route = hash.replace(/^#\/?/u, "")
  if (route.length === 0) {
    return { kind: "home" }
  }

  const [routeKind, routeValue] = route.split("/")
  if (routeKind === "graph") {
    return { kind: "graph" }
  }

  if (routeKind === "article" && routeValue !== undefined) {
    return { kind: "article", slug: decodeURIComponent(routeValue) }
  }

  if (routeKind === "category" && isCategoryId(routeValue)) {
    return { kind: "category", category: routeValue }
  }

  if (routeKind === "tag" && routeValue !== undefined) {
    return { kind: "tag", tag: decodeURIComponent(routeValue) }
  }

  return { kind: "home" }
}

export function searchArticles(
  articles: readonly Article[],
  routeState: RouteState,
  query: string,
): readonly Article[] {
  const normalizedQuery = query.trim().toLowerCase()
  return articles.filter((article) => {
    const matchesRoute = routeMatchesArticle(routeState, article)
    const matchesQuery = normalizedQuery.length === 0 || article.searchText.includes(normalizedQuery)
    return matchesRoute && matchesQuery
  })
}

export function collectTags(articles: readonly Article[]): readonly string[] {
  const tagSet = new Set<string>()
  for (const article of articles) {
    for (const tag of article.tags) {
      tagSet.add(tag)
    }
  }

  return [...tagSet].sort((leftTag, rightTag) => leftTag.localeCompare(rightTag))
}

export function findArticleBySlug(
  articles: readonly Article[],
  slug: string,
): Article | undefined {
  return articles.find((article) => article.slug === slug)
}

function routeMatchesArticle(routeState: RouteState, article: Article): boolean {
  switch (routeState.kind) {
    case "home":
    case "article":
    case "graph":
      return true
    case "category":
      return article.category === routeState.category
    case "tag":
      return article.tags.some((tag) => tag.toLowerCase() === routeState.tag.toLowerCase())
    default:
      return assertNever(routeState)
  }
}

function isCategoryId(value: string | undefined): value is CategoryId {
  return (
    value === "digital-io" ||
    value === "plc-fundamentals" ||
    value === "analog-signals" ||
    value === "motion-control" ||
    value === "troubleshooting"
  )
}

function assertNever(value: never): never {
  throw new Error(`Unhandled route: ${JSON.stringify(value)}`)
}
