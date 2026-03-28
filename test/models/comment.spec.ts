import { describe, it, expect } from 'vitest'
import { validate } from 'class-validator'
import { Comment } from '../../src/comments/entities/comment.entity.js'

// Source: /input/src/Entity/Comment.php

describe('Comment entity validations', () => {
  describe('body:NotBlank', () => {
    it('should fail validation when body is empty', async () => {
      const comment = new Comment()
      comment.body = ''

      const errors = await validate(comment)
      const bodyErrors = errors.filter((e) => e.property === 'body')

      expect(bodyErrors.length).toBeGreaterThan(0)
      expect(bodyErrors[0].constraints).toHaveProperty('isNotEmpty')
    })

    it('should fail validation when body is undefined', async () => {
      const comment = new Comment()

      const errors = await validate(comment)
      const bodyErrors = errors.filter((e) => e.property === 'body')

      expect(bodyErrors.length).toBeGreaterThan(0)
    })

    it('should pass validation when body is provided', async () => {
      const comment = new Comment()
      comment.body = 'This is a valid comment body'

      const errors = await validate(comment)
      const bodyErrors = errors.filter((e) => e.property === 'body')

      expect(bodyErrors.length).toBe(0)
    })
  })
})
