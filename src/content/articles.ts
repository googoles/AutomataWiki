import { parseArticle } from "./markdown"
import { buildConceptGraph } from "./graph"

const articleModules = import.meta.glob<string>("./articles/*.mdx", {
  eager: true,
  import: "default",
  query: "?raw",
})

export const allArticles = Object.entries(articleModules)
  .map(([articlePath, rawMdx]) => parseArticle(articlePath, rawMdx))
  .sort((leftArticle, rightArticle) => leftArticle.title.localeCompare(rightArticle.title))

export const conceptGraph = buildConceptGraph(allArticles)
