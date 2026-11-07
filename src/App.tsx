import { useEffect, useMemo, useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { allArticles, conceptGraph } from "./content/articles"
import { categories } from "./content/categories"
import {
  findNode,
  getGraphNeighborhood,
  relationLabel,
} from "./content/graph"
import { relationTypes, type Article, type Category, type GraphEdge, type GraphNode, type RouteState } from "./content/types"
import { collectTags, findArticleBySlug, parseHashRoute, searchArticles } from "./search"

export function App() {
  const [query, setQuery] = useState("")
  const [routeState, setRouteState] = useState<RouteState>(() => parseHashRoute(window.location.hash))

  useEffect(() => {
    const handleHashChange = () => setRouteState(parseHashRoute(window.location.hash))
    window.addEventListener("hashchange", handleHashChange)
    return () => window.removeEventListener("hashchange", handleHashChange)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [routeState])

  const filteredArticles = useMemo(
    () => searchArticles(allArticles, routeState, query),
    [query, routeState],
  )
  const tags = useMemo(() => collectTags(allArticles), [])
  const selectedArticle = selectArticle(routeState, filteredArticles)

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#/">
          <span className="brand-mark">AW</span>
          <span>
            <strong>Automation Wiki</strong>
            <small>Industrial automation concepts, mapped as a graph.</small>
          </span>
        </a>
        <label className="search-box">
          <span>Search concepts, tags, and symptoms</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try PNP, debounce, MC_Home, current loop..."
          />
        </label>
      </header>

      <main className="workspace">
        <aside className="rail" aria-label="Major categories">
          <h1>Automation Wiki</h1>
          <p>
            A practical field guide for sensors, PLC logic, analog signals, motion, and
            troubleshooting.
          </p>
          <nav className="category-nav">
            <a className={routeState.kind === "graph" ? "category-link active" : "category-link"} href="#/graph">
              <strong>Concept Graph</strong>
              <span>Explore ontology links, relation types, and neighborhoods.</span>
            </a>
            {categories.map((category) => (
              <CategoryLink key={category.id} category={category} routeState={routeState} />
            ))}
          </nav>
          <section className="tag-cloud" aria-label="Tags">
            <h2>Tags</h2>
            <div>
              {tags.map((tag) => (
                <a key={tag} href={`#/tag/${encodeURIComponent(tag)}`}>
                  {tag}
                </a>
              ))}
            </div>
          </section>
        </aside>

        <section className="article-index" aria-label="Article index">
          <div className="index-header">
            <div>
              <span className="eyebrow">{describeRoute(routeState)}</span>
              <h2>{filteredArticles.length} concepts</h2>
            </div>
            <a className="all-link" href="#/">
              All
            </a>
          </div>
          <div className="article-list">
            {filteredArticles.map((article) => (
              <ArticleRow
                key={article.slug}
                article={article}
                isSelected={article.slug === selectedArticle.slug}
              />
            ))}
          </div>
        </section>

        {routeState.kind === "graph" ? <GraphExplorer /> : <ArticleReader article={selectedArticle} />}
      </main>
    </div>
  )
}

function CategoryLink({
  category,
  routeState,
}: {
  readonly category: Category
  readonly routeState: RouteState
}) {
  const isActive = routeState.kind === "category" && routeState.category === category.id
  return (
    <a className={isActive ? "category-link active" : "category-link"} href={`#/category/${category.id}`}>
      <strong>{category.name}</strong>
      <span>{category.description}</span>
    </a>
  )
}

function ArticleRow({
  article,
  isSelected,
}: {
  readonly article: Article
  readonly isSelected: boolean
}) {
  return (
    <a className={isSelected ? "article-row selected" : "article-row"} href={`#/article/${article.slug}`}>
      <span className="article-category">{categoryName(article.category)}</span>
      <strong>{article.title}</strong>
      <span>{article.summary}</span>
      <span className="row-tags">{article.tags.slice(0, 3).join(" / ")}</span>
    </a>
  )
}

function ArticleReader({ article }: { readonly article: Article }) {
  const relatedArticles = article.related
    .map((slug) => findArticleBySlug(allArticles, slug))
    .filter((relatedArticle) => relatedArticle !== undefined)

  return (
    <article className="reader">
      <div className="reader-meta">
        <a href={`#/category/${article.category}`}>{categoryName(article.category)}</a>
        <span>{article.conceptType.replaceAll("_", " ")}</span>
        <span>{article.difficulty}</span>
        {article.tags.map((tag) => (
          <a key={tag} href={`#/tag/${encodeURIComponent(tag)}`}>
            {tag}
          </a>
        ))}
      </div>
      <h2>{article.title}</h2>
      <p className="summary">{article.summary}</p>
      <section className="ontology-summary" aria-label="Concept metadata">
        <div>
          <strong>Concept ID</strong>
          <code>{article.id}</code>
        </div>
        <div>
          <strong>Aliases</strong>
          <span>{article.aliases.join(" / ")}</span>
        </div>
      </section>
      <div className="markdown-body">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.body}</ReactMarkdown>
      </div>
      <ConceptGraphPanel article={article} />
      <section className="related-section">
        <h3>Related</h3>
        <div className="related-links">
          {relatedArticles.map((relatedArticle) => (
            <a key={relatedArticle.slug} href={`#/article/${relatedArticle.slug}`}>
              {relatedArticle.title}
            </a>
          ))}
        </div>
      </section>
      <section className="sources-section">
        <h3>Sources</h3>
        <ul>
          {article.sources.map((source) => (
            <li key={`${source.title}-${source.detail}`}>
              <strong>{source.title}</strong>
              <span>{source.detail}</span>
            </li>
          ))}
        </ul>
      </section>
    </article>
  )
}

function ConceptGraphPanel({ article }: { readonly article: Article }) {
  const [depth, setDepth] = useState<1 | 2>(1)
  const neighborhood = useMemo(
    () => getGraphNeighborhood(conceptGraph, article.id, depth),
    [article.id, depth],
  )
  const relatedNodes = neighborhood.nodes.filter((node) => node.id !== article.id)

  return (
    <section className="graph-panel" aria-label="Concept graph">
      <div className="graph-panel-header">
        <div>
          <span className="eyebrow">Concept graph</span>
          <h3>{depth}-hop neighborhood</h3>
        </div>
        <div className="segmented-control" aria-label="Graph depth">
          <button type="button" className={depth === 1 ? "active" : ""} onClick={() => setDepth(1)}>
            1-hop
          </button>
          <button type="button" className={depth === 2 ? "active" : ""} onClick={() => setDepth(2)}>
            2-hop
          </button>
        </div>
      </div>

      <div className="focus-node">
        <span>Current concept</span>
        <strong>{neighborhood.focus.title}</strong>
        <small>{neighborhood.focus.aliases.join(" / ")}</small>
      </div>

      <div className="graph-node-grid">
        {relatedNodes.map((node) => (
          <ConceptNodeCard key={node.id} node={node} />
        ))}
      </div>

      <RelationList edges={neighborhood.edges} />
    </section>
  )
}

function GraphExplorer() {
  const [query, setQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("")
  const [relationFilter, setRelationFilter] = useState("")
  const normalizedQuery = query.trim().toLowerCase()

  const matchedNodeIds = new Set(
    conceptGraph.nodes
      .filter((node) => {
        const categoryMatches = categoryFilter.length === 0 || node.category === categoryFilter
        const queryHaystack = [
          node.title,
          node.id,
          node.aliases.join(" "),
          node.tags.join(" "),
          node.summary,
        ].join(" ").toLowerCase()
        const queryMatches = normalizedQuery.length === 0 || queryHaystack.includes(normalizedQuery)
        return categoryMatches && queryMatches
      })
      .map((node) => node.id),
  )

  const explorerEdges = conceptGraph.edges.filter((edge) => {
    const relationMatches = relationFilter.length === 0 || edge.type === relationFilter
    const touchesMatchedNode = matchedNodeIds.has(edge.source) || matchedNodeIds.has(edge.target)
    return relationMatches && touchesMatchedNode
  })
  const explorerNodeIds = new Set(matchedNodeIds)
  for (const edge of explorerEdges) {
    explorerNodeIds.add(edge.source)
    explorerNodeIds.add(edge.target)
  }
  const explorerNodes = conceptGraph.nodes.filter((node) => explorerNodeIds.has(node.id))

  return (
    <article className="reader graph-explorer">
      <div className="reader-meta">
        <span>graph.json</span>
        <span>{conceptGraph.nodes.length} concepts</span>
        <span>{conceptGraph.edges.length} relations</span>
      </div>
      <h2>Concept graph explorer</h2>
      <p className="summary">
        Search the Automation Wiki ontology, filter by category, and narrow the visible edges by relation type.
      </p>

      <section className="graph-controls" aria-label="Graph filters">
        <label>
          <span>Search concepts</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try ADC, MC_MoveAbsolute, sourcing..."
          />
        </label>
        <label>
          <span>Category</span>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Relation</span>
          <select value={relationFilter} onChange={(event) => setRelationFilter(event.target.value)}>
            <option value="">All relation types</option>
            {relationTypes.map((relationType) => (
              <option key={relationType} value={relationType}>
                {relationLabel(relationType)}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="explorer-stats" aria-label="Filtered graph counts">
        <div>
          <strong>{matchedNodeIds.size}</strong>
          <span>matching concepts</span>
        </div>
        <div>
          <strong>{explorerNodes.length}</strong>
          <span>visible concepts</span>
        </div>
        <div>
          <strong>{explorerEdges.length}</strong>
          <span>visible relations</span>
        </div>
      </section>

      <div className="graph-node-grid explorer-grid">
        {explorerNodes.map((node) => (
          <ConceptNodeCard key={node.id} node={node} />
        ))}
      </div>

      <RelationList edges={explorerEdges} />
    </article>
  )
}

function ConceptNodeCard({ node }: { readonly node: GraphNode }) {
  return (
    <a className="concept-card" href={`#/article/${node.slug}`}>
      <span>{categoryName(node.category)}</span>
      <strong>{node.title}</strong>
      <small>{node.conceptType.replaceAll("_", " ")} / {node.difficulty}</small>
    </a>
  )
}

function RelationList({ edges }: { readonly edges: readonly GraphEdge[] }) {
  if (edges.length === 0) {
    return (
      <div className="empty-graph">
        <strong>No visible relations</strong>
        <span>Adjust the search or filters to widen the graph neighborhood.</span>
      </div>
    )
  }

  return (
    <div className="relation-list" aria-label="Visible relations">
      {edges.map((edge) => (
        <RelationRow key={`${edge.source}-${edge.type}-${edge.target}`} edge={edge} />
      ))}
    </div>
  )
}

function RelationRow({ edge }: { readonly edge: GraphEdge }) {
  const source = findNode(conceptGraph.nodes, edge.source)
  const target = findNode(conceptGraph.nodes, edge.target)
  if (source === undefined || target === undefined) {
    return null
  }

  return (
    <div className="relation-row">
      <a href={`#/article/${source.slug}`}>{source.title}</a>
      <span>{relationLabel(edge.type)}</span>
      <a href={`#/article/${target.slug}`}>{target.title}</a>
    </div>
  )
}

function selectArticle(routeState: RouteState, filteredArticles: readonly Article[]): Article {
  if (routeState.kind === "article") {
    const article = findArticleBySlug(allArticles, routeState.slug)
    if (article !== undefined) {
      return article
    }
  }

  const firstArticle = filteredArticles[0]
  if (firstArticle !== undefined) {
    return firstArticle
  }

  const fallbackArticle = allArticles[0]
  if (fallbackArticle !== undefined) {
    return fallbackArticle
  }

  throw new MissingArticleError()
}

class MissingArticleError extends Error {
  constructor() {
    super("Automation Wiki requires at least one article")
    this.name = "MissingArticleError"
  }
}

function describeRoute(routeState: RouteState): string {
  switch (routeState.kind) {
    case "home":
      return "All categories"
    case "article":
      return "Article"
    case "category":
      return categoryName(routeState.category)
    case "tag":
      return `Tagged ${routeState.tag}`
    case "graph":
      return "Concept graph"
    default:
      return assertNever(routeState)
  }
}

function categoryName(categoryId: Article["category"]): string {
  const category = categories.find((categoryItem) => categoryItem.id === categoryId)
  if (category !== undefined) {
    return category.name
  }

  return categoryId
}

function assertNever(value: never): never {
  throw new Error(`Unhandled route: ${JSON.stringify(value)}`)
}
