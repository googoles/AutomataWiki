import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { allArticles, conceptGraph } from "./content/articles"
import { categories } from "./content/categories"
import { buildConceptGraph, getGraphNeighborhood, GraphValidationError } from "./content/graph"
import { ArticleParseError, parseArticle } from "./content/markdown"
import type { Article } from "./content/types"
import { parseHashRoute, searchArticles } from "./search"

describe("Automation Wiki content", () => {
  it("loads at least 35 seed concepts with required ontology metadata", () => {
    expect(allArticles.length).toBeGreaterThanOrEqual(35)

    for (const article of allArticles) {
      expect(article.id).toBe(article.slug)
      expect(article.title.length).toBeGreaterThan(0)
      expect(article.aliases.length).toBeGreaterThan(0)
      expect(article.summary.length).toBeGreaterThan(0)
      expect(article.body.length).toBeGreaterThan(0)
      expect(article.tags.length).toBeGreaterThan(0)
      expect(article.conceptType.length).toBeGreaterThan(0)
      expect(article.difficulty.length).toBeGreaterThan(0)
      expect(article.relations.length).toBeGreaterThan(0)
      expect(article.related.length).toBeGreaterThan(0)
      expect(article.sources.length).toBeGreaterThan(0)
    }
  })

  it("generates graph.json from article frontmatter", () => {
    const graphJson = readFileSync("public/graph.json", "utf8")

    expect(graphJson).toContain("\"schemaVersion\": 1")
    expect(graphJson).toContain("\"nodes\"")
    expect(graphJson).toContain("\"edges\"")
    expect(graphJson).toContain("\"adc-in-plc-analog-input\"")
  })

  it("keeps relation targets resolvable", () => {
    const conceptIds = new Set(allArticles.map((article) => article.id))

    for (const article of allArticles) {
      for (const relation of article.relations) {
        expect(conceptIds.has(relation.target)).toBe(true)
      }
    }
  })

  it("fails validation when a relation target is missing", () => {
    expect(() =>
      buildConceptGraph([
        articleFixture("known-concept", [{ type: "related_to", target: "missing-concept" }]),
      ]),
    ).toThrow(GraphValidationError)
  })

  it("fails parsing when a relation type is outside the allowed enum", () => {
    const invalidArticle = `---
id: invalid-relation
title: "Invalid Relation"
aliases: ["bad relation"]
category: digital-io
concept_type: term
difficulty: foundation
tags: [test]
summary: "Invalid relation fixture."
relations: ["not_allowed|known-concept"]
sources: ["Fixture|Test source"]
---

## Body

Fixture body.
`

    expect(() => parseArticle("./articles/invalid-relation.mdx", invalidArticle)).toThrow(ArticleParseError)
  })

  it("searches across title, tags, and body", () => {
    const titleMatches = searchArticles(allArticles, { kind: "home" }, "PNP")
    const tagMatches = searchArticles(allArticles, { kind: "home" }, "PLCopen")
    const bodyMatches = searchArticles(allArticles, { kind: "home" }, "integrator windup")

    expect(titleMatches.map((article) => article.slug)).toContain("pnp-vs-npn")
    expect(tagMatches.map((article) => article.slug)).toContain("mc-power")
    expect(bodyMatches.map((article) => article.slug)).toContain("function-block")
  })

  it("filters article lists by category and tag routes", () => {
    const categoryRoute = parseHashRoute("#/category/motion-control")
    const tagRoute = parseHashRoute("#/tag/scaling")

    expect(searchArticles(allArticles, categoryRoute, "").length).toBeGreaterThanOrEqual(5)
    expect(searchArticles(allArticles, tagRoute, "").map((article) => article.slug)).toContain(
      "4-20-ma-scaling",
    )
  })

  it("shows the five major homepage categories", () => {
    expect(categories.map((category) => category.name)).toEqual([
      "Digital IO",
      "PLC Fundamentals",
      "Analog Signals",
      "Motion Control",
      "Troubleshooting",
    ])
  })

  it("connects ADC to the required 1-hop concepts", () => {
    const neighborhood = getGraphNeighborhood(conceptGraph, "adc-in-plc-analog-input", 1)
    const titles = neighborhood.nodes.map((node) => node.title)

    expect(titles).toEqual(expect.arrayContaining([
      "Analog Input",
      "Sigma-Delta ADC",
      "SAR ADC",
      "DAC in PLC Analog Output",
      "Resolution",
      "Sampling Rate",
      "4-20 mA Scaling",
    ]))
  })

  it("connects MC_MoveAbsolute to the required 1-hop concepts", () => {
    const neighborhood = getGraphNeighborhood(conceptGraph, "mc-moveabsolute", 1)
    const titles = neighborhood.nodes.map((node) => node.title)

    expect(titles).toEqual(expect.arrayContaining([
      "PLCopen Motion Overview",
      "Axis",
      "MC_Power",
      "MC_Home",
      "MC_Stop",
      "Following Error",
      "Software Limit",
    ]))
  })
})

function articleFixture(id: string, relations: Article["relations"]): Article {
  return {
    id,
    slug: id,
    title: "Known Concept",
    aliases: ["known"],
    category: "digital-io",
    conceptType: "term",
    difficulty: "foundation",
    tags: ["test"],
    summary: "Fixture concept.",
    related: relations.map((relation) => relation.target),
    relations,
    sources: [{ title: "Fixture", detail: "Test source" }],
    body: "Fixture body.",
    searchText: "known concept fixture",
  }
}
