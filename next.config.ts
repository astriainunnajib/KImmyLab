import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const parseURL = (raw?: string) => {
  if (!raw) return undefined
  try {
    return new URL(raw)
  } catch {
    return undefined
  }
}

const makePublicPreviewURL = parseURL(process.env.FIGMA_PUBLIC_URL)
const previewURLs = [
  makePublicPreviewURL,
  parseURL(process.env.APP_URL),
  parseURL(process.env.SHARED_APP_URL),
].filter((u): u is URL => Boolean(u))

const allowedDevHostnames = Array.from(
  new Set([...previewURLs.map((u) => u.hostname), '*.run.app']),
)
const allowedActionHosts = Array.from(
  new Set([...previewURLs.map((u) => u.host), '*.run.app']),
)

const nextConfig: NextConfig = {
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
  output: 'standalone',
  images: {
    loader: 'custom',
    loaderFile: './figma-image-loader.ts',
  },
  // Don't block publishing or preview deploys on errors if the emitted JS is valid
  typescript: {
    ignoreBuildErrors: true,
  },
  // `next dev` serves the Make / AI Studio preview at a per-sandbox cross-origin host.
  // Next blocks dev resources (`/_next/*`, HMR WebSocket, internal endpoints) unless
  // the preview origin is listed here, preventing client hydration inside the iframe.
  // Dev-only - ignored by `next build`.
  allowedDevOrigins: allowedDevHostnames,
  // Prerender source maps add ~100 MB per static build worker
  enablePrerenderSourceMaps: false,
  experimental: {
    // Caps static build workers (~250-380 MB each) to lower `next build` peak memory
    cpus: 2,
    // Payload Admin uses Next Server Actions. Allow exact platform-provisioned preview hosts.
    serverActions: {
      allowedOrigins: allowedActionHosts,
    },
  },
  env: {
    NEXT_PUBLIC_SITE_URL:
      process.env.FIGMA_PUBLIC_URL || process.env.APP_URL || 'http://localhost:3000',
    // NOTE: Do not add FIGMA_OAUTH_CLIENT_SECRET, FIGMA_CONTENT_API_ACCESS_KEY,
    // or any other credential here. Values placed in `env` are inlined into
    // the JavaScript bundle by Next.js at build time and become readable by
    // anyone who can load the app's client assets. Server-side code
    // (payload.config.ts, route handlers, server components) can still read
    // these values from `process.env.*` without declaring them here. Only
    // public, non-secret values that explicitly need to be available in
    // browser code should be added - and those should use the `NEXT_PUBLIC_*`
    // naming convention.
    FIGMA_CONTENT_API_CONTENT_SYSTEM_ID: process.env.FIGMA_CONTENT_API_CONTENT_SYSTEM_ID,
    FIGMA_CONTENT_API_URL: process.env.FIGMA_CONTENT_API_URL,
    FIGMA_OAUTH_CLIENT_ID: process.env.FIGMA_OAUTH_CLIENT_ID,
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
