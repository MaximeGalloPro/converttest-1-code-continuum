import { describe, it, expect } from 'vitest'
import { validate } from 'class-validator'
import { Tag } from '../../src/tags/entities/tag.entity.js'

// Source: /input/src/Entity/Tag.php

describe('Tag entity validations', () => {
  describe('name:UniqueEntity', () => {
    it('should have a name property', async () => {
      const tag = new Tag()
      tag.name = 'dragons'

      expect(tag).toHaveProperty('name')
      expect(tag.name).toBe('dragons')
    })

    it('should fail validation when name is empty', async () => {
      const tag = new Tag()
      tag.name = ''

      const errors = await validate(tag)
      const nameErrors = errors.filter((e) => e.property === 'name')

      expect(nameErrors.length).toBeGreaterThan(0)
    })

    it('should pass validation when name is provided', async () => {
      const tag = new Tag()
      tag.name = 'reactjs'

      const errors = await validate(tag)
      const nameErrors = errors.filter((e) => e.property === 'name')

      expect(nameErrors.length).toBe(0)
    })

    it('should enforce a maximum length of 255 characters', async () => {
      const tag = new Tag()
      tag.name = 'a'.repeat(256)

      const errors = await validate(tag)
      const nameErrors = errors.filter((e) => e.property === 'name')

      expect(nameErrors.length).toBeGreaterThan(0)
    })
  })
})
