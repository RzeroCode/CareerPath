import { describe, expect, it } from 'vitest'
import { MAX_SKILLS, readProfile, toApiProfile, writeProfile } from './profile'

const read = (query: string) => readProfile(new URLSearchParams(query))

describe('readProfile', () => {
  it('reads ids and a comma-separated skill list', () => {
    expect(read('university=3&program_type=1&company=7&skills=4,9')).toEqual({
      university: 3, program_type: 1, company: 7, skills: [4, 9],
    })
  })

  it('drops what is not a positive whole number', () => {
    expect(read('university=abc&program_type=-1&company=1.5&skills=0,2,x,,3e2,08')).toEqual({
      university: undefined, program_type: undefined, company: undefined, skills: [2, 8],
    })
  })

  it('drops ids too long to stay exact', () => {
    expect(read('university=1234567890123456&company=123456789012345').university).toBeUndefined()
    expect(read('company=123456789012345').company).toBe(123456789012345)
  })

  it('removes repeated skills and keeps at most the API limit', () => {
    expect(read('skills=5,5,6').skills).toEqual([5, 6])
    const many = Array.from({ length: 60 }, (_, i) => i + 1).join(',')
    expect(read(`skills=${many}`).skills).toHaveLength(MAX_SKILLS)
  })
})

it('writes back what it reads, leaving out empty parts', () => {
  const profile = read('company=7&skills=4,9')
  expect(writeProfile(profile).toString()).toBe('company=7&skills=4%2C9')
  expect(readProfile(writeProfile(profile))).toEqual(profile)
  expect(writeProfile({ skills: [] }).toString()).toBe('')
})

it('sends only chosen parts, and nothing when nothing is chosen', () => {
  expect(toApiProfile(read('skills=4'))).toEqual({ skills: [4] })
  expect(toApiProfile(read('university=2&program_type=5'))).toEqual({ university: 2, program_type: 5 })
  expect(toApiProfile(read(''))).toBeNull()
})
