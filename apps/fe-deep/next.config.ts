import { createSecurityHeaders } from '@repo/security-headers';
import type { NextConfig } from 'next';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const hasSupabaseUrl = SUPABASE_URL !== undefined && URL.canParse(SUPABASE_URL);
const SUPABASE_SOURCES = hasSupabaseUrl ? [new URL(SUPABASE_URL).origin] : [];

const securityHeaders = createSecurityHeaders({ sources: { 'connect-src': SUPABASE_SOURCES } });

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  transpilePackages: ['@repo/supabase'],
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
