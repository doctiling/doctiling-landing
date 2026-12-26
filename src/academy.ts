// Doctiling Academy (spec landing 010): the free, public academy at doctiling.academy.
// One place for its address, its pathways and which lesson goes deeper on each guide.
// The landing shows the academy only when the host passes `academyUrl` (the SaaS
// edition does); `ACADEMY_URL` is the canonical address for llms.txt and `sameAs`.
import type { GuideSlug } from './guides';

export const ACADEMY_URL = 'https://doctiling.academy';

/** The academy's four pathways (`/rutas/<id>`), titled as the academy titles them (it is in Spanish). */
export const ACADEMY_PATHWAYS = [
  { id: 'fundamentos', title: 'Fundamentos de IA para documentos' },
  { id: 'busqueda', title: 'Búsqueda y RAG en producción' },
  { id: 'agentes', title: 'Agentes, herramientas y MCP' },
  { id: 'control', title: 'IA segura y bajo control' },
] as const;

/**
 * Lesson ids published on the academy's main branch (doctiling-academy content/academy.json).
 * A guide may only point at one of these: tests fail if the map names another.
 */
export const ACADEMY_LESSON_IDS = [
  'que-es-un-llm', 'tokens-y-contexto', 'alucinaciones', 'embeddings', 'busqueda-vectorial', 'chunking',
  'rag-en-una-leccion', 'citas-verificables', 'ocr-y-extraccion', 'tablas-y-sql', 'busqueda-hibrida',
  'umbrales-y-reranking', 'investigacion-web', 'evaluar-un-rag', 'agentes-y-herramientas', 'agente-que-edita',
  'tareas-programadas', 'mcp', 'prompt-injection', 'permisos-y-roles', 'clasificacion-y-ia-externa', 'auditoria',
  'modelos-locales',
] as const;

export type AcademyTarget =
  | { kind: 'lesson'; id: (typeof ACADEMY_LESSON_IDS)[number]; title: string }
  | { kind: 'pathway'; id: (typeof ACADEMY_PATHWAYS)[number]['id']; title: string };

/** The lesson (or pathway) that goes deeper on each guide. */
export const GUIDE_ACADEMY: Record<GuideSlug, AcademyTarget> = {
  'ai-knowledge-base': { kind: 'pathway', id: 'fundamentos', title: 'Fundamentos de IA para documentos' },
  'what-is-mcp': { kind: 'lesson', id: 'mcp', title: 'MCP: conectar tu conocimiento a cualquier asistente' },
  'rag-vs-curated-knowledge-base': { kind: 'lesson', id: 'rag-en-una-leccion', title: 'RAG en una lección' },
  'chat-with-your-documents': { kind: 'lesson', id: 'citas-verificables', title: 'Citas verificables' },
  'private-ai-knowledge-base': { kind: 'lesson', id: 'modelos-locales', title: 'Modelos locales vs. modelos por API' },
};

export type AcademyPlacement = 'nav' | 'footer' | 'guide' | 'home' | 'search';

export const academyTargetPath = (target: AcademyTarget): string =>
  target.kind === 'lesson' ? `/lecciones/${target.id}` : `/rutas/${target.id}`;

/** `<base><path>` with UTM tags naming where on www the click came from. */
export function academyHref(base: string, path: string, placement: AcademyPlacement): string {
  const root = base.replace(/\/+$/, '');
  const query = `utm_source=www&utm_medium=landing&utm_campaign=${placement}`;
  return `${root}${path || '/'}?${query}`;
}
