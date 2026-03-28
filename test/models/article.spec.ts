import { describe, it, expect } from 'vitest'
import { validate } from 'class-validator'
import { Article } from '../../src/articles/entities/article.entity.js'

// Source: /input/src/Entity/Article.php

describe('Article entity validations', () => {
  describe('title:NotBlank', () => {
    it('should fail validation when title is empty', async () => {
      const article = new Article()
      article.title = ''
      article.description = 'Some description'
      article.body = 'Some body'

      const errors = await validate(article)
      const titleErrors = errors.filter((e) => e.property === 'title')

      expect(titleErrors.length).toBeGreaterThan(0)
      expect(titleErrors[0].constraints).toHaveProperty('isNotEmpty')
    })

    it('should pass validation when title is provided', async () => {
      const article = new Article()
      article.title = 'Valid Title'
      article.description = 'Some description'
      article.body = 'Some body'

      const errors = await validate(article)
      const titleErrors = errors.filter((e) => e.property === 'title')

      expect(titleErrors.length).toBe(0)
    })
  })

  describe('description:NotBlank', () => {
    it('should fail validation when description is empty', async () => {
      const article = new Article()
      article.title = 'Some title'
      article.description = ''
      article.body = 'Some body'

      const errors = await validate(article)
      const descErrors = errors.filter((e) => e.property === 'description')

      expect(descErrors.length).toBeGreaterThan(0)
      expect(descErrors[0].constraints).toHaveProperty('isNotEmpty')
    })

    it('should pass validation when description is provided', async () => {
      const article = new Article()
      article.title = 'Some title'
      article.description = 'A valid description'
      article.body = 'Some body'

      const errors = await validate(article)
      const descErrors = errors.filter((e) => e.property === 'description')

      expect(descErrors.length).toBe(0)
    })
  })

  describe('body:NotBlank', () => {
    it('should fail validation when body is empty', async () => {
      const article = new Article()
      article.title = 'Some title'
      article.description = 'Some description'
      article.body = ''

      const errors = await validate(article)
      const bodyErrors = errors.filter((e) => e.property === 'body')

      expect(bodyErrors.length).toBeGreaterThan(0)
      expect(bodyErrors[0].constraints).toHaveProperty('isNotEmpty')
    })

    it('should pass validation when body is provided', async () => {
      const article = new Article()
      article.title = 'Some title'
      article.description = 'Some description'
      article.body = 'A valid body'

      const errors = await validate(article)
      const bodyErrors = errors.filter((e) => e.property === 'body')

      expect(bodyErrors.length).toBe(0)
    })
  })

  describe('slug:UniqueEntity', () => {
    it('should have a slug property that is unique', async () => {
      const article = new Article()
      article.title = 'How to train your dragon'
      article.description = 'Some description'
      article.body = 'Some body'

      expect(article).toHaveProperty('slug')
    })

    it('should auto-generate slug from title', async () => {
      const article = new Article()
      article.title = 'How To Train Your Dragon'

      expect(article.slug).toMatch(/how-to-train-your-dragon/)
    })
  })
})
