import {
  conceptTypes,
  difficulties,
  relationTypes,
  type Article,
  type CategoryId,
  type ConceptRelation,
  type ConceptType,
  type Difficulty,
  type RelationType,
  type Source,
} from "./types"

type ParsedFrontmatter = Record<string, string | readonly string[]>

export class ArticleParseError extends Error {
  constructor(readonly articlePath: string, message: string) {
    super(`${articlePath}: ${message}`)
    this.name = "ArticleParseError"
  }
}

const frontmatterPattern = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/u
const categoryIds: readonly CategoryId[] = [
  "digital-io",
  "plc-fundamentals",
  "analog-signals",
  "motion-control",
  "troubleshooting",
] as const

export function parseArticle(articlePath: string, rawMdx: string): Article {
  const match = rawMdx.match(frontmatterPattern)
  if (match === null) {
    throw new ArticleParseError(articlePath, "missing frontmatter block")
  }

  const frontmatterBlock = match[1]
  const body = match[2]
  if (frontmatterBlock === undefined || body === undefined) {
    throw new ArticleParseError(articlePath, "frontmatter block is incomplete")
  }

  const fields = parseFrontmatter(frontmatterBlock)
  const id = getString(fields, "id", articlePath)
  const title = getString(fields, "title", articlePath)
  const aliases = getStringList(fields, "aliases", articlePath)
  const category = getCategory(fields, articlePath)
  const conceptType = getConceptType(fields, articlePath)
  const difficulty = getDifficulty(fields, articlePath)
  const tags = getStringList(fields, "tags", articlePath)
  const summary = getString(fields, "summary", articlePath)
  const relations = getRelations(fields, articlePath)
  const sources = getSources(fields, articlePath)
  const slug = slugFromPath(articlePath)
  if (id !== slug) {
    throw new ArticleParseError(articlePath, `frontmatter id "${id}" must match slug "${slug}"`)
  }

  return {
    id,
    slug,
    title,
    aliases,
    category,
    conceptType,
    difficulty,
    tags,
    summary,
    related: uniqueStrings(relations.map((relation) => relation.target)),
    relations,
    sources,
    body: body.trim(),
    searchText: [title, aliases.join(" "), category, conceptType, difficulty, tags.join(" "), summary, body]
      .join(" ")
      .toLowerCase(),
  }
}

function parseFrontmatter(frontmatterBlock: string): ParsedFrontmatter {
  const fields: Record<string, string | readonly string[]> = {}

  for (const line of frontmatterBlock.split("\n")) {
    const separatorIndex = line.indexOf(":")
    if (separatorIndex < 1) {
      continue
    }

    const key = line.slice(0, separatorIndex).trim()
    const value = line.slice(separatorIndex + 1).trim()
    fields[key] = parseValue(value)
  }

  return fields
}

function parseValue(value: string): string | readonly string[] {
  if (!value.startsWith("[") || !value.endsWith("]")) {
    return unquote(value)
  }

  const innerValue = value.slice(1, -1).trim()
  if (innerValue.length === 0) {
    return []
  }

  return innerValue.split(",").map((item) => unquote(item.trim()))
}

function unquote(value: string): string {
  if (value.startsWith("\"") && value.endsWith("\"")) {
    return value.slice(1, -1)
  }

  return value
}

function getString(fields: ParsedFrontmatter, key: string, articlePath: string): string {
  const value = fields[key]
  if (typeof value === "string" && value.length > 0) {
    return value
  }

  throw new ArticleParseError(articlePath, `frontmatter field "${key}" must be a string`)
}

function getStringList(
  fields: ParsedFrontmatter,
  key: string,
  articlePath: string,
): readonly string[] {
  const value = fields[key]
  if (Array.isArray(value) && value.length > 0) {
    return value
  }

  throw new ArticleParseError(articlePath, `frontmatter field "${key}" must be a non-empty list`)
}

function getCategory(fields: ParsedFrontmatter, articlePath: string): CategoryId {
  const category = getString(fields, "category", articlePath)
  if (isCategoryId(category)) {
    return category
  }

  throw new ArticleParseError(articlePath, `unknown category "${category}"`)
}

function isCategoryId(value: string): value is CategoryId {
  return categoryIds.some((categoryId) => categoryId === value)
}

function getConceptType(fields: ParsedFrontmatter, articlePath: string): ConceptType {
  const conceptType = getString(fields, "concept_type", articlePath)
  if (isConceptType(conceptType)) {
    return conceptType
  }

  throw new ArticleParseError(articlePath, `unknown concept_type "${conceptType}"`)
}

function getDifficulty(fields: ParsedFrontmatter, articlePath: string): Difficulty {
  const difficulty = getString(fields, "difficulty", articlePath)
  if (isDifficulty(difficulty)) {
    return difficulty
  }

  throw new ArticleParseError(articlePath, `unknown difficulty "${difficulty}"`)
}

function isConceptType(value: string): value is ConceptType {
  return conceptTypes.some((conceptType) => conceptType === value)
}

function isDifficulty(value: string): value is Difficulty {
  return difficulties.some((difficulty) => difficulty === value)
}

function getRelations(fields: ParsedFrontmatter, articlePath: string): readonly ConceptRelation[] {
  return getStringList(fields, "relations", articlePath).map((relation) => {
    const [type, target, extra] = relation.split("|").map((part) => part.trim())
    if (type === undefined || target === undefined || extra !== undefined || target.length === 0) {
      throw new ArticleParseError(articlePath, "relation entries must use relation_type|target_id")
    }

    if (!isRelationType(type)) {
      throw new ArticleParseError(articlePath, `unknown relation type "${type}"`)
    }

    return { type, target }
  })
}

function isRelationType(value: string): value is RelationType {
  return relationTypes.some((relationType) => relationType === value)
}

function getSources(fields: ParsedFrontmatter, articlePath: string): readonly Source[] {
  return getStringList(fields, "sources", articlePath).map((source) => {
    const separatorIndex = source.indexOf("|")
    if (separatorIndex < 1) {
      throw new ArticleParseError(articlePath, "source entries must use title|detail")
    }

    return {
      title: source.slice(0, separatorIndex).trim(),
      detail: source.slice(separatorIndex + 1).trim(),
    }
  })
}

function slugFromPath(articlePath: string): string {
  const fileName = articlePath.split("/").at(-1)
  if (fileName === undefined || !fileName.endsWith(".mdx")) {
    throw new ArticleParseError(articlePath, "article path must end with .mdx")
  }

  return fileName.slice(0, -4)
}

function uniqueStrings(values: readonly string[]): readonly string[] {
  return [...new Set(values)]
}
