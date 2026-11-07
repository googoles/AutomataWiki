import type { Article, ConceptGraph, GraphEdge, GraphNode, RelationType } from "./types"

export class GraphValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "GraphValidationError"
  }
}

export type GraphNeighborhood = {
  readonly focus: GraphNode
  readonly nodes: readonly GraphNode[]
  readonly edges: readonly GraphEdge[]
}

export function buildConceptGraph(
  articles: readonly Article[],
  generatedAt = "static-build",
): ConceptGraph {
  const ids = new Set<string>()
  for (const article of articles) {
    if (ids.has(article.id)) {
      throw new GraphValidationError(`duplicate concept id "${article.id}"`)
    }
    ids.add(article.id)
  }

  const edges: GraphEdge[] = []
  for (const article of articles) {
    for (const relation of article.relations) {
      if (!ids.has(relation.target)) {
        throw new GraphValidationError(
          `${article.id} has ${relation.type} relation to missing concept "${relation.target}"`,
        )
      }
      edges.push({
        source: article.id,
        target: relation.target,
        type: relation.type,
      })
    }
  }

  return {
    schemaVersion: 1,
    generatedAt,
    nodes: articles.map(articleToNode),
    edges,
  }
}

export function getGraphNeighborhood(
  graph: ConceptGraph,
  focusId: string,
  depth: 1 | 2,
): GraphNeighborhood {
  const focus = findNode(graph.nodes, focusId)
  if (focus === undefined) {
    throw new GraphValidationError(`missing focus concept "${focusId}"`)
  }

  const distances = new Map<string, number>([[focusId, 0]])
  const visited = new Set<string>([focusId])
  let frontier = new Set<string>([focusId])
  for (let hop = 0; hop < depth; hop += 1) {
    const nextFrontier = new Set<string>()
    for (const edge of graph.edges) {
      const touchesSource = frontier.has(edge.source)
      const touchesTarget = frontier.has(edge.target)
      if (touchesSource && !visited.has(edge.target)) {
        nextFrontier.add(edge.target)
      }
      if (touchesTarget && !visited.has(edge.source)) {
        nextFrontier.add(edge.source)
      }
    }

    for (const nextId of nextFrontier) {
      visited.add(nextId)
      distances.set(nextId, hop + 1)
    }
    frontier = nextFrontier
  }

  const nodes = graph.nodes.filter((node) => visited.has(node.id))
  const edges = graph.edges.filter((edge) => {
    const sourceDistance = distances.get(edge.source)
    const targetDistance = distances.get(edge.target)
    if (sourceDistance === undefined || targetDistance === undefined) {
      return false
    }

    return Math.min(sourceDistance, targetDistance) < depth
  })
  return { focus, nodes, edges }
}

export function relationLabel(type: RelationType): string {
  switch (type) {
    case "broader_than":
      return "broader than"
    case "narrower_than":
      return "narrower than"
    case "part_of":
      return "part of"
    case "has_part":
      return "has part"
    case "uses":
      return "uses"
    case "used_by":
      return "used by"
    case "requires":
      return "requires"
    case "defined_by":
      return "defined by"
    case "confused_with":
      return "confused with"
    case "related_to":
      return "related to"
    case "failure_mode_of":
      return "failure mode of"
    case "troubleshooted_by":
      return "troubleshooted by"
    case "example_of":
      return "example of"
    default:
      return assertNever(type)
  }
}

export function findNode(nodes: readonly GraphNode[], id: string): GraphNode | undefined {
  return nodes.find((node) => node.id === id)
}

function articleToNode(article: Article): GraphNode {
  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    aliases: article.aliases,
    category: article.category,
    conceptType: article.conceptType,
    difficulty: article.difficulty,
    tags: article.tags,
    summary: article.summary,
    sources: article.sources,
  }
}

function assertNever(value: never): never {
  throw new GraphValidationError(`Unhandled relation type: ${String(value)}`)
}
