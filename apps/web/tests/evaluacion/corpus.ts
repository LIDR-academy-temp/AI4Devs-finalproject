/**
 * Conjunto de evaluación de la búsqueda híbrida (S15).
 *
 * 24 repositorios públicos reales, con su descripción y sus topics de
 * GitHub (en inglés, como llegan) y un análisis en español con la forma del
 * que produce el modelo de verdad (`packages/ai/src/prompts/analyze.ts`). Y
 * 16 consultas en lenguaje natural, cada una con los repositorios que
 * deberían salir. Varias consultas usan otras palabras que el análisis
 * («parecidos» frente a «similitud», «autoalojado» frente a «en tu
 * servidor»), para que el conjunto no mida solo la coincidencia literal.
 *
 * Lo escribió el agente al construir la evaluación: el análisis es una
 * aproximación del que daría el modelo, no su salida. Con embeddings reales
 * el canal semántico pesa distinto (ver `docs/ai-architecture.md`).
 */
export type EntradaCorpus = {
  fullName: string
  description: string
  topics: string[]
  language: string
  resumen: string
  proposito: string
  casos: string[]
}

export const CORPUS: EntradaCorpus[] = [
  {
    fullName: 'pgvector/pgvector',
    description: 'Open-source vector similarity search for Postgres',
    topics: ['postgres', 'vector', 'similarity-search', 'nearest-neighbor-search'],
    language: 'C',
    resumen: 'Extensión de PostgreSQL para guardar embeddings y buscar por similitud vectorial.',
    proposito: 'Hacer búsqueda por vecinos más cercanos dentro de la base de datos Postgres.',
    casos: ['Búsqueda semántica sobre tus tablas', 'Recomendaciones por similitud'],
  },
  {
    fullName: 'qdrant/qdrant',
    description:
      'Qdrant - High-performance, massive-scale Vector Database and Vector Search Engine',
    topics: ['vector-database', 'search-engine', 'rust', 'embeddings'],
    language: 'Rust',
    resumen: 'Base de datos vectorial y motor de búsqueda de vectores, escrita en Rust.',
    proposito: 'Guardar embeddings y servir búsquedas de similitud a gran escala.',
    casos: ['Recuperación para RAG', 'Búsqueda semántica de documentos'],
  },
  {
    fullName: 'meilisearch/meilisearch',
    description:
      'A lightning-fast search engine API bringing AI-powered hybrid search to your sites and applications.',
    topics: ['search-engine', 'full-text-search', 'typo-tolerance', 'instant-search'],
    language: 'Rust',
    resumen: 'Motor de búsqueda de texto completo, instantáneo y tolerante a erratas.',
    proposito: 'Dar búsqueda al teclear en webs y aplicaciones sin configurar nada.',
    casos: ['Buscador de un catálogo', 'Búsqueda instantánea en una web'],
  },
  {
    fullName: 'typesense/typesense',
    description:
      'Open Source alternative to Algolia + Pinecone and an Easier-to-Use alternative to ElasticSearch',
    topics: ['search-engine', 'typo-tolerance', 'full-text-search', 'algolia'],
    language: 'C++',
    resumen: 'Motor de búsqueda abierto, rápido y tolerante a erratas, alternativa a Algolia.',
    proposito: 'Búsqueda con facetas y corrección de errores de escritura para aplicaciones.',
    casos: ['Buscador de comercio electrónico', 'Búsqueda con facetas'],
  },
  {
    fullName: 'drizzle-team/drizzle-orm',
    description: 'Headless TypeScript ORM with a head.',
    topics: ['orm', 'typescript', 'postgresql', 'sql'],
    language: 'TypeScript',
    resumen: 'ORM de TypeScript ligero y tipado, cercano a SQL.',
    proposito: 'Consultar bases de datos SQL desde TypeScript con tipos y migraciones.',
    casos: ['Acceso a PostgreSQL desde Node', 'Migraciones generadas desde el esquema'],
  },
  {
    fullName: 'prisma/prisma',
    description:
      'Next-generation ORM for Node.js & TypeScript | PostgreSQL, MySQL, MariaDB, SQL Server, SQLite, MongoDB and CockroachDB',
    topics: ['orm', 'typescript', 'database', 'nodejs'],
    language: 'TypeScript',
    resumen: 'ORM para Node.js y TypeScript con un esquema declarativo y cliente generado.',
    proposito: 'Modelar la base de datos en un esquema y consultarla con un cliente tipado.',
    casos: ['Acceso a datos en un backend de Node', 'Migraciones de esquema'],
  },
  {
    fullName: 'vercel/next.js',
    description: 'The React Framework',
    topics: ['react', 'nextjs', 'ssr', 'server-rendering'],
    language: 'JavaScript',
    resumen: 'Framework de React para aplicaciones web con renderizado en el servidor.',
    proposito: 'Construir aplicaciones React con rutas, SSR y generación estática.',
    casos: ['Aplicaciones web completas', 'Sitios con renderizado en el servidor'],
  },
  {
    fullName: 'sveltejs/kit',
    description: 'web development, streamlined',
    topics: ['svelte', 'framework', 'ssr', 'vite'],
    language: 'JavaScript',
    resumen: 'Framework de aplicaciones para Svelte, con rutas y renderizado en el servidor.',
    proposito: 'Construir aplicaciones web con Svelte de principio a fin.',
    casos: ['Aplicaciones web con Svelte', 'Sitios estáticos'],
  },
  {
    fullName: 'tailwindlabs/tailwindcss',
    description: 'A utility-first CSS framework for rapid UI development.',
    topics: ['css', 'tailwindcss', 'utility-first', 'design-system'],
    language: 'TypeScript',
    resumen: 'Framework de CSS de clases utilitarias para maquetar interfaces rápido.',
    proposito: 'Dar estilo a una interfaz con clases pequeñas en el propio marcado.',
    casos: ['Maquetar interfaces', 'Sistemas de diseño con tokens'],
  },
  {
    fullName: 'microsoft/playwright',
    description: 'Playwright is a framework for Web Testing and Automation.',
    topics: ['testing', 'e2e-testing', 'browser-automation', 'chromium'],
    language: 'TypeScript',
    resumen: 'Framework para automatizar navegadores y escribir pruebas web de extremo a extremo.',
    proposito: 'Probar aplicaciones web en Chromium, Firefox y WebKit con una sola API.',
    casos: ['Pruebas E2E', 'Automatizar tareas en el navegador'],
  },
  {
    fullName: 'vitest-dev/vitest',
    description: 'Next generation testing framework powered by Vite.',
    topics: ['testing', 'unit-testing', 'vite', 'test-runner'],
    language: 'TypeScript',
    resumen: 'Ejecutor de pruebas unitarias rápido, compatible con Jest y basado en Vite.',
    proposito: 'Escribir y ejecutar pruebas unitarias de proyectos JavaScript y TypeScript.',
    casos: ['Pruebas unitarias', 'Cobertura de código'],
  },
  {
    fullName: 'aquasecurity/trivy',
    description:
      'Find vulnerabilities, misconfigurations, secrets, SBOM in containers, Kubernetes, code repositories, clouds and more',
    topics: ['security', 'vulnerability-scanner', 'containers', 'sbom'],
    language: 'Go',
    resumen:
      'Escáner de vulnerabilidades y configuraciones inseguras en imágenes de contenedor y código.',
    proposito: 'Detectar CVE en imágenes Docker y dependencias antes de desplegar.',
    casos: ['Escaneo de imágenes en CI', 'Generar un SBOM'],
  },
  {
    fullName: 'gitleaks/gitleaks',
    description: 'Find secrets with Gitleaks',
    topics: ['security', 'secrets', 'git', 'devsecops'],
    language: 'Go',
    resumen: 'Detector de secretos, como claves y tokens, en repositorios git y en su historia.',
    proposito: 'Evitar que una clave o un token acabe publicado en un repositorio.',
    casos: ['Revisar los commits de un PR', 'Gancho de pre-commit'],
  },
  {
    fullName: 'open-telemetry/opentelemetry-js',
    description: 'OpenTelemetry JavaScript Client',
    topics: ['opentelemetry', 'tracing', 'observability', 'metrics'],
    language: 'TypeScript',
    resumen: 'SDK de OpenTelemetry para JavaScript: trazas, métricas y logs de aplicaciones Node.',
    proposito: 'Instrumentar una aplicación y exportar su telemetría con OTLP.',
    casos: ['Trazas distribuidas', 'Métricas de servicios Node'],
  },
  {
    fullName: 'grafana/grafana',
    description: 'The open and composable observability and data visualization platform.',
    topics: ['observability', 'monitoring', 'dashboards', 'metrics'],
    language: 'TypeScript',
    resumen: 'Plataforma de paneles para visualizar métricas, logs y trazas.',
    proposito: 'Montar paneles y alertas sobre los datos de monitorización.',
    casos: ['Paneles de métricas', 'Alertas'],
  },
  {
    fullName: 'ollama/ollama',
    description: 'Get up and running with large language models.',
    topics: ['llm', 'llama', 'local', 'ai'],
    language: 'Go',
    resumen: 'Herramienta para descargar y ejecutar modelos de lenguaje grandes en tu máquina.',
    proposito: 'Usar LLM abiertos sin depender de una API en la nube.',
    casos: ['Chat con un modelo sin conexión', 'Prototipos con LLM privados'],
  },
  {
    fullName: 'ggml-org/llama.cpp',
    description: 'LLM inference in C/C++',
    topics: ['llm', 'inference', 'ggml', 'quantization'],
    language: 'C++',
    resumen: 'Inferencia de modelos de lenguaje en C y C++, con cuantización para CPU.',
    proposito: 'Ejecutar LLM con pocos recursos, incluso sin GPU.',
    casos: ['Inferencia en CPU', 'Modelos cuantizados'],
  },
  {
    fullName: 'langchain-ai/langgraph',
    description: 'Build resilient language agents as graphs.',
    topics: ['agents', 'llm', 'graph', 'langchain'],
    language: 'Python',
    resumen: 'Librería para construir agentes de LLM como grafos de estados.',
    proposito: 'Orquestar agentes con memoria, ciclos y control humano.',
    casos: ['Agentes con varias herramientas', 'Flujos de agentes con estado'],
  },
  {
    fullName: 'n8n-io/n8n',
    description: 'Fair-code workflow automation platform with native AI capabilities.',
    topics: ['automation', 'workflow', 'integrations', 'low-code'],
    language: 'TypeScript',
    resumen:
      'Plataforma de automatización de flujos que conecta APIs y servicios con nodos visuales.',
    proposito: 'Automatizar procesos entre aplicaciones sin escribir un servicio entero.',
    casos: ['Integrar aplicaciones', 'Automatizaciones con IA'],
  },
  {
    fullName: 'louislam/uptime-kuma',
    description: 'A fancy self-hosted monitoring tool',
    topics: ['monitoring', 'uptime', 'self-hosted', 'status-page'],
    language: 'JavaScript',
    resumen:
      'Monitor de disponibilidad que se instala en tu propio servidor, con página de estado.',
    proposito: 'Vigilar si tus webs responden y avisar cuando caen.',
    casos: ['Comprobar una web cada minuto', 'Página de estado pública'],
  },
  {
    fullName: 'cloudflare/cloudflared',
    description: 'Cloudflare Tunnel client',
    topics: ['tunnel', 'cloudflare', 'proxy', 'zero-trust'],
    language: 'Go',
    resumen: 'Cliente de Cloudflare Tunnel para publicar servicios sin abrir puertos.',
    proposito: 'Dar acceso público a un servidor interno a través de una conexión saliente.',
    casos: [
      'Publicar una web desde un VPS sin puertos abiertos',
      'Acceso seguro a servicios internos',
    ],
  },
  {
    fullName: 'caddyserver/caddy',
    description: 'Fast and extensible multi-platform HTTP/1-2-3 web server with automatic HTTPS',
    topics: ['web-server', 'https', 'reverse-proxy', 'tls'],
    language: 'Go',
    resumen: 'Servidor web y proxy inverso con certificados HTTPS automáticos.',
    proposito: 'Servir webs con TLS sin gestionar certificados a mano.',
    casos: ['Proxy inverso delante de una aplicación', 'HTTPS automático'],
  },
  {
    fullName: 'redis/redis',
    description:
      'For developers, who are building real-time data-driven applications, Redis is the preferred, fastest, and most feature-rich cache, data structure server, and document and vector query engine.',
    topics: ['cache', 'database', 'key-value', 'in-memory'],
    language: 'C',
    resumen: 'Almacén de datos en memoria: caché, colas y estructuras clave-valor.',
    proposito: 'Guardar datos de acceso muy rápido, como sesiones o colas.',
    casos: ['Caché de aplicaciones', 'Colas de trabajos'],
  },
  {
    fullName: 'antirez/kilo',
    description: 'A text editor in less than 1000 LOC with syntax highlight and search.',
    topics: ['editor', 'terminal', 'c'],
    language: 'C',
    resumen: 'Editor de texto para la terminal en menos de mil líneas de C.',
    proposito: 'Aprender cómo se hace un editor de texto desde cero.',
    casos: ['Editar ficheros en la terminal', 'Estudiar el código de un editor'],
  },
]

export type Consulta = { consulta: string; esperados: string[] }

export const CONSULTAS: Consulta[] = [
  { consulta: 'buscar vectores parecidos dentro de postgres', esperados: ['pgvector/pgvector'] },
  {
    consulta: 'almacén de embeddings para recuperación',
    esperados: ['qdrant/qdrant', 'pgvector/pgvector'],
  },
  {
    consulta: 'búsqueda que corrige faltas de ortografía',
    esperados: ['meilisearch/meilisearch', 'typesense/typesense'],
  },
  {
    consulta: 'orm tipado para node',
    esperados: ['drizzle-team/drizzle-orm', 'prisma/prisma'],
  },
  {
    consulta: 'probar mi web en varios navegadores automáticamente',
    esperados: ['microsoft/playwright'],
  },
  { consulta: 'ejecutar tests unitarios rápido', esperados: ['vitest-dev/vitest'] },
  {
    consulta: 'fallos de seguridad conocidos en mis contenedores',
    esperados: ['aquasecurity/trivy'],
  },
  { consulta: 'contraseñas subidas por error al repositorio', esperados: ['gitleaks/gitleaks'] },
  {
    consulta: 'trazas y métricas de mi aplicación',
    esperados: ['open-telemetry/opentelemetry-js', 'grafana/grafana'],
  },
  {
    consulta: 'modelos de lenguaje en mi ordenador sin nube',
    esperados: ['ollama/ollama', 'ggml-org/llama.cpp'],
  },
  { consulta: 'agentes de llm con grafos', esperados: ['langchain-ai/langgraph'] },
  { consulta: 'conectar servicios sin programar', esperados: ['n8n-io/n8n'] },
  { consulta: 'vigilar si mi web está caída, autoalojado', esperados: ['louislam/uptime-kuma'] },
  {
    consulta: 'acceder desde internet a una máquina detrás de un nat',
    esperados: ['cloudflare/cloudflared'],
  },
  {
    consulta: 'react con renderizado en el servidor',
    esperados: ['vercel/next.js'],
  },
  { consulta: 'editor de texto minimalista en c', esperados: ['antirez/kilo'] },
]
