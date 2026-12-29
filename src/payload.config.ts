import path from 'path'
import { buildFigmaConfig } from '@payloadcms/figma'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en as adminLanguage } from '@payloadcms/translations/languages/en'
import { buildConfig, createDatabaseAdapter, type DatabaseAdapterObj } from 'payload'
import { fileURLToPath } from 'url'
import { Admins } from './collections/Admins'
import { Media } from './collections/Media'
import { Folders } from './collections/Folders'
import { Tags } from './collections/Tags'
import { Users } from './collections/Users'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const sharedConfig = {
  admin: {
    user: Admins.slug,
    constrainWidth: true,
    dashboard: {
      widgets: [],
      defaultLayout: [
        { widgetSlug: 'activity' as const, width: 'full' as const },
        { widgetSlug: 'collections' as const, width: 'full' as const },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  i18n: {
    fallbackLanguage: 'en' as const,
    supportedLanguages: { en: adminLanguage },
  },
  collections: [Admins, Media, Folders, Tags, Users],
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  localization: {
    locales: [{ code: 'en', label: 'English' }],
    fallback: true,
    defaultLocale: 'en',
  },
  plugins: [mcpPlugin({})],
}

const emptyPage = async () => ({
  docs: [],
  totalDocs: 0,
  limit: 10,
  totalPages: 1,
  page: 1,
  pagingCounter: 1,
  hasPrevPage: false,
  hasNextPage: false,
  prevPage: null,
  nextPage: null,
})

const standaloneDbAdapter: DatabaseAdapterObj = {
  name: 'standalone-noop',
  defaultIDType: 'text',
  init: ({ payload }) =>
    createDatabaseAdapter({
      name: 'standalone-noop',
      packageName: 'standalone-noop',
      defaultIDType: 'text',
      payload,
      init: async () => undefined,
      connect: async () => undefined,
      destroy: async () => undefined,
      beginTransaction: async () => null,
      commitTransaction: async () => undefined,
      rollbackTransaction: async () => undefined,
      count: async () => ({ totalDocs: 0 }),
      countGlobalVersions: async () => ({ totalDocs: 0 }),
      countVersions: async () => ({ totalDocs: 0 }),
      create: async ({ data }) => ({ id: 'standalone', ...data }),
      createGlobal: async ({ data }) => ({ id: 'standalone', ...data }),
      createGlobalVersion: async ({ versionData }) => ({
        id: 'standalone',
        parent: 'standalone',
        version: versionData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }),
      createVersion: async ({ versionData }) => ({
        id: 'standalone',
        parent: 'standalone',
        version: versionData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }),
      deleteMany: async () => undefined,
      deleteOne: async () => null as never,
      deleteVersions: async () => undefined,
      find: emptyPage,
      findDistinct: async () => ({
        values: [],
        totalDocs: 0,
        limit: 10,
        totalPages: 1,
        page: 1,
        pagingCounter: 1,
        hasPrevPage: false,
        hasNextPage: false,
        prevPage: null,
        nextPage: null,
      }),
      findGlobal: async () => ({}) as never,
      findGlobalVersions: emptyPage,
      findOne: async () => null,
      findVersions: emptyPage,
      queryDrafts: emptyPage,
      updateGlobal: async ({ data }) => ({ id: 'standalone', ...data }),
      updateGlobalVersion: async ({ versionData }) => ({
        id: 'standalone',
        parent: 'standalone',
        version: versionData.version,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }),
      updateJobs: async () => null,
      updateMany: async () => null,
      updateOne: async ({ data }) => ({ id: 'standalone', ...data }),
      updateVersion: async ({ versionData }) => ({
        id: 'standalone',
        parent: 'standalone',
        version: versionData.version,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }),
      upsert: async ({ data }) => ({ id: 'standalone', ...data }),
    }),
}

export default process.env.FIGMA_EID
  ? buildFigmaConfig({
      ...sharedConfig,
      figma: {
        imageTransforms: {
          collections: { [Media.slug]: { variants: [] } },
        },
      },
    })
  : buildConfig({
      ...sharedConfig,
      plugins: [],
      secret: process.env.PAYLOAD_SECRET || 'kimylab-standalone-runtime',
      editor: lexicalEditor(),
      db: standaloneDbAdapter,
    })
