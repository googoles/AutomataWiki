export type CategoryId =
  | "digital-io"
  | "plc-fundamentals"
  | "analog-signals"
  | "motion-control"
  | "troubleshooting"

export type Category = {
  readonly id: CategoryId
  readonly name: string
  readonly description: string
}

export type Source = {
  readonly title: string
  readonly detail: string
}

export const conceptTypes = [
  "device",
  "signal",
  "module",
  "function_block",
  "standard",
  "fault",
  "parameter",
  "wiring",
  "pattern",
  "procedure",
  "term",
] as const

export type ConceptType = (typeof conceptTypes)[number]

export const difficulties = ["foundation", "intermediate", "advanced"] as const

export type Difficulty = (typeof difficulties)[number]

export const relationTypes = [
  "broader_than",
  "narrower_than",
  "part_of",
  "has_part",
  "uses",
  "used_by",
  "requires",
  "defined_by",
  "confused_with",
  "related_to",
  "failure_mode_of",
  "troubleshooted_by",
  "example_of",
] as const

export type RelationType = (typeof relationTypes)[number]

export type ConceptRelation = {
  readonly type: RelationType
  readonly target: string
}

export type Article = {
  readonly id: string
  readonly slug: string
  readonly title: string
  readonly aliases: readonly string[]
  readonly category: CategoryId
  readonly conceptType: ConceptType
  readonly difficulty: Difficulty
  readonly tags: readonly string[]
  readonly summary: string
  readonly related: readonly string[]
  readonly relations: readonly ConceptRelation[]
  readonly sources: readonly Source[]
  readonly body: string
  readonly searchText: string
}

export type GraphNode = {
  readonly id: string
  readonly slug: string
  readonly title: string
  readonly aliases: readonly string[]
  readonly category: CategoryId
  readonly conceptType: ConceptType
  readonly difficulty: Difficulty
  readonly tags: readonly string[]
  readonly summary: string
  readonly sources: readonly Source[]
}

export type GraphEdge = {
  readonly source: string
  readonly target: string
  readonly type: RelationType
}

export type ConceptGraph = {
  readonly schemaVersion: 1
  readonly generatedAt: string
  readonly nodes: readonly GraphNode[]
  readonly edges: readonly GraphEdge[]
}

export type RouteState =
  | { readonly kind: "home" }
  | { readonly kind: "article"; readonly slug: string }
  | { readonly kind: "category"; readonly category: CategoryId }
  | { readonly kind: "tag"; readonly tag: string }
  | { readonly kind: "graph" }
