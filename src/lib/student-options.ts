export const grades = ['10', '11', '12'] as const
export const schoolTypes = ['SMA', 'SMK'] as const
export type Grade = (typeof grades)[number]
export type SchoolType = (typeof schoolTypes)[number]

export function isGrade(value: unknown): value is Grade {
  return grades.some((grade) => grade === value)
}

export function isSchoolType(value: unknown): value is SchoolType {
  return schoolTypes.some((school) => school === value)
}
