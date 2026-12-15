import type { Access, CollectionConfig } from 'payload'
import { grades, schoolTypes } from '@/lib/student-options'

const ownProfile: Access = ({ req }) =>
  String(req.user?.collection) === 'users' && req.user ? { id: { equals: req.user.id } } : false

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Siswa', plural: 'Siswa' },
  admin: { hidden: true, useAsTitle: 'name' },
  endpoints: false,
  graphQL: false,
  auth: { tokenExpiration: 8 * 60 * 60, useSessions: true, maxLoginAttempts: 5 },
  access: {
    admin: () => false,
    create: ({ req }) => !req.user && req.context.studentSignup === true,
    read: ownProfile,
    update: () => false,
    delete: () => false,
  },
  fields: [
    { name: 'name', label: 'Nama', type: 'text', required: true, minLength: 2, maxLength: 80 },
    {
      name: 'schoolType',
      label: 'Jenis sekolah',
      type: 'select',
      required: true,
      options: [...schoolTypes],
    },
    { name: 'grade', label: 'Kelas', type: 'select', required: true, options: [...grades] },
  ],
}
