import { mkdir, readdir, readFile, writeFile } from "node:fs/promises"
import { basename, join } from "node:path"

const articleDir = new URL("../src/content/articles/", import.meta.url)
const outputPath = new URL("../public/graph.json", import.meta.url)

const relationTypes = [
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
]

const frontmatterPattern = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/u

const articleFiles = (await readdir(articleDir))
  .filter((fileName) => fileName.endsWith(".mdx"))
  .sort((left, right) => left.localeCompare(right))

const concepts = await Promise.all(
  articleFiles.map(async (fileName) => {
    const rawMdx = await readFile(new URL(fileName, articleDir), "utf8")
    return parseConcept(fileName, rawMdx)
  }),
)

const ids = new Set()
for (const concept of concepts) {
  if (ids.has(concept.id)) {
    throw new Error(`duplicate concept id "${concept.id}"`)
  }
  ids.add(concept.id)
}

const edges = []
for (const concept of concepts) {
  for (const relation of concept.relations) {
    if (!ids.has(relation.target)) {
      throw new Error(`${concept.id} has ${relation.type} relation to missing concept "${relation.target}"`)
    }
    edges.push({
      source: concept.id,
      target: relation.target,
      type: relation.type,
    })
  }
}

const graph = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  nodes: concepts.map(({ relations, ...concept }) => concept),
  edges,
}

await mkdir(new URL("../public/", import.meta.url), { recursive: true })
await writeFile(outputPath, `${JSON.stringify(graph, null, 2)}\n`)
console.log(`generated ${join("public", "graph.json")} with ${graph.nodes.length} concepts and ${graph.edges.length} edges`)

function parseConcept(fileName, rawMdx) {
  const match = rawMdx.match(frontmatterPattern)
  if (match === null) {
    throw new Error(`${fileName}: missing frontmatter block`)
  }

  const frontmatterBlock = match[1]
  const fields = parseFrontmatter(frontmatterBlock)
  const id = getString(fields, "id", fileName)
  const slug = basename(fileName, ".mdx")
  if (id !== slug) {
    throw new Error(`${fileName}: frontmatter id "${id}" must match slug "${slug}"`)
  }

  return {
    id,
    slug,
    title: getString(fields, "title", fileName),
    aliases: getStringList(fields, "aliases", fileName),
    category: getString(fields, "category", fileName),
    conceptType: getString(fields, "concept_type", fileName),
    difficulty: getString(fields, "difficulty", fileName),
    tags: getStringList(fields, "tags", fileName),
    summary: getString(fields, "summary", fileName),
    sources: getStringList(fields, "sources", fileName).map((source) => {
      const separatorIndex = source.indexOf("|")
      if (separatorIndex < 1) {
        throw new Error(`${fileName}: source entries must use title|detail`)
      }
      return {
        title: source.slice(0, separatorIndex).trim(),
        detail: source.slice(separatorIndex + 1).trim(),
      }
    }),
    relations: getStringList(fields, "relations", fileName).map((relation) => {
      const parts = relation.split("|").map((part) => part.trim())
      const type = parts[0]
      const target = parts[1]
      if (parts.length !== 2 || type === undefined || target === undefined || target.length === 0) {
        throw new Error(`${fileName}: relation entries must use relation_type|target_id`)
      }
      if (!relationTypes.includes(type)) {
        throw new Error(`${fileName}: unknown relation type "${type}"`)
      }
      return { type, target }
    }),
  }
}

function parseFrontmatter(frontmatterBlock) {
  const fields = {}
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

function parseValue(value) {
  if (!value.startsWith("[") || !value.endsWith("]")) {
    return unquote(value)
  }

  const innerValue = value.slice(1, -1).trim()
  if (innerValue.length === 0) {
    return []
  }

  return innerValue.split(",").map((item) => unquote(item.trim()))
}

function unquote(value) {
  if (value.startsWith("\"") && value.endsWith("\"")) {
    return value.slice(1, -1)
  }
  return value
}

function getString(fields, key, fileName) {
  const value = fields[key]
  if (typeof value === "string" && value.length > 0) {
    return value
  }
  throw new Error(`${fileName}: frontmatter field "${key}" must be a string`)
}

function getStringList(fields, key, fileName) {
  const value = fields[key]
  if (Array.isArray(value) && value.length > 0) {
    return value
  }
  throw new Error(`${fileName}: frontmatter field "${key}" must be a non-empty list`)
}
