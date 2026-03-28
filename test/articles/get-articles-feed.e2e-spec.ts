import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/Article/GetArticlesFeedController.php

describe('GetArticlesFeedController (e2e)', () => {
  let app: INestApplication

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()
    app = moduleFixture.createNestApplication()
    await app.init()
  })

  afterAll(async () => {
    await app.close()
  })

  describe('GET /api/articles/feed', () => {
    describe('happy path', () => {
      it('should return articles from followed authors with default pagination', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .get('/api/articles/feed')
          .set('Authorization', `Token ${token}`)
          .expect(200)

        expect(response.body).toHaveProperty('articles')
        expect(response.body).toHaveProperty('articlesCount')
        expect(Array.isArray(response.body.articles)).toBe(true)
        expect(typeof response.body.articlesCount).toBe('number')

        if (response.body.articles.length > 0) {
          const article = response.body.articles[0]
          expect(article).toMatchObject({
            slug: expect.any(String),
            title: expect.any(String),
            description: expect.any(String),
            body: expect.any(String),
            tagList: expect.any(Array),
            createdAt: expect.any(String),
            updatedAt: expect.any(String),
            favorited: expect.any(Boolean),
            favoritesCount: expect.any(Number),
            author: expect.objectContaining({
              username: expect.any(String),
              following: true,
            }),
          })
        }
      })

      it('should respect the limit query parameter', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .get('/api/articles/feed?limit=5')
          .set('Authorization', `Token ${token}`)
          .expect(200)

        expect(response.body.articles.length).toBeLessThanOrEqual(5)
      })

      it('should respect the offset query parameter', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .get('/api/articles/feed?offset=10')
          .set('Authorization', `Token ${token}`)
          .expect(200)

        expect(response.body).toHaveProperty('articles')
        expect(response.body).toHaveProperty('articlesCount')
      })
    })

    describe('error cases', () => {
      it('should return 401 when no authorization token is provided', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/articles/feed')
          .expect(401)

        expect(response.body).toHaveProperty('errors')
      })

      it('should return 401 when an invalid token is provided', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/articles/feed')
          .set('Authorization', 'Token invalid-token')
          .expect(401)

        expect(response.body).toHaveProperty('errors')
      })
    })
  })
})
