create table if not exists ontology_categories (
  id text primary key,
  name text not null,
  description text not null
);

create table if not exists ontology_concepts (
  id text primary key,
  slug text not null unique,
  title text not null,
  aliases text[] not null default '{}',
  category_id text not null references ontology_categories(id) on update cascade on delete restrict,
  concept_type text not null check (
    concept_type in (
      'device',
      'signal',
      'module',
      'function_block',
      'standard',
      'fault',
      'parameter',
      'wiring',
      'pattern',
      'procedure',
      'term'
    )
  ),
  difficulty text not null check (difficulty in ('foundation', 'intermediate', 'advanced')),
  tags text[] not null default '{}',
  summary text not null,
  body_mdx text not null,
  search_document tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('simple', array_to_string(aliases, ' ')), 'B') ||
    setweight(to_tsvector('simple', array_to_string(tags, ' ')), 'B') ||
    setweight(to_tsvector('simple', coalesce(summary, '')), 'C') ||
    setweight(to_tsvector('simple', coalesce(body_mdx, '')), 'D')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists ontology_relations (
  source_id text not null references ontology_concepts(id) on update cascade on delete cascade,
  target_id text not null references ontology_concepts(id) on update cascade on delete restrict,
  relation_type text not null check (
    relation_type in (
      'broader_than',
      'narrower_than',
      'part_of',
      'has_part',
      'uses',
      'used_by',
      'requires',
      'defined_by',
      'confused_with',
      'related_to',
      'failure_mode_of',
      'troubleshooted_by',
      'example_of'
    )
  ),
  primary key (source_id, target_id, relation_type),
  check (source_id <> target_id)
);

create table if not exists ontology_sources (
  concept_id text not null references ontology_concepts(id) on update cascade on delete cascade,
  source_order integer not null,
  title text not null,
  detail text not null,
  primary key (concept_id, source_order)
);

create index if not exists ontology_concepts_category_idx
  on ontology_concepts(category_id);

create index if not exists ontology_concepts_tags_idx
  on ontology_concepts using gin(tags);

create index if not exists ontology_concepts_aliases_idx
  on ontology_concepts using gin(aliases);

create index if not exists ontology_concepts_search_idx
  on ontology_concepts using gin(search_document);

create index if not exists ontology_relations_source_idx
  on ontology_relations(source_id);

create index if not exists ontology_relations_target_idx
  on ontology_relations(target_id);

create index if not exists ontology_relations_type_idx
  on ontology_relations(relation_type);

create or replace view ontology_graph_edges as
select
  source.id as source_id,
  source.slug as source_slug,
  source.title as source_title,
  relation.relation_type,
  target.id as target_id,
  target.slug as target_slug,
  target.title as target_title
from ontology_relations relation
join ontology_concepts source on source.id = relation.source_id
join ontology_concepts target on target.id = relation.target_id;

create or replace view ontology_skos_export as
select
  concept.id as concept_uri,
  concept.title as pref_label,
  concept.aliases as alt_labels,
  category.name as concept_scheme,
  concept.summary as scope_note
from ontology_concepts concept
join ontology_categories category on category.id = concept.category_id;
