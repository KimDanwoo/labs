import withBundleAnalyzer from '@next/bundle-analyzer';
import { createSecurityHeaders } from '@repo/security-headers';
import type { NextConfig } from 'next';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const hasSupabaseUrl = SUPABASE_URL !== undefined && URL.canParse(SUPABASE_URL);
const SUPABASE_SOURCES = hasSupabaseUrl ? [new URL(SUPABASE_URL).origin] : [];
const SECURITY_HEADERS = createSecurityHeaders({ sources: { 'connect-src': SUPABASE_SOURCES } });
const GUESS_WORD_DATA_FILES = ['./data/guess-word/**/*'];

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  transpilePackages: ['@repo/supabase'],
  outputFileTracingIncludes: {
    '/api/guess-word': GUESS_WORD_DATA_FILES,
    '/api/guess-word/*': GUESS_WORD_DATA_FILES,
  },
  async headers() {
    return [{ source: '/(.*)', headers: SECURITY_HEADERS }];
  },
};

const analyzed = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

export default analyzed(nextConfig);
