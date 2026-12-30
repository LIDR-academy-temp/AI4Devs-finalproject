import { join } from 'node:path';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Las instrucciones para agentes están en el AGENTS.md de la raíz: Next.js no genera otras.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // La raíz del workspace, donde pnpm instala las dependencias.
  turbopack: { root: join(import.meta.dirname, '..') },
};

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig);
