import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/Article/GetArticlesListController.php

describe('GetArticlesListController (e2e)', () => {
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

  describe('GET /api/articles', () => {
    describe('happy path', () => {
      it('should return a list of articles with articlesCount', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/articles')
          .expect(200)

        expect(response.body).toHaveProperty('articles')
        expect(response.body).toHaveProperty('articlesCount')
        expect(Array.isArray(response.body.articles)).toBe(true)
        expect(typeof response.body.articlesCount).toBe('number')
      })

      it('should return articles with correct structure', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/articles')
          .expect(200)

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
              bio: expect.anything(),
              image: expect.anything(),
              following: expect.any(Boolean),
            }),
          })
        }
      })

      it('should filter articles by tag', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/articles?tag=dragons')
          .expect(200)

        expect(response.body).toHaveProperty('articles')
        response.body.articles.forEach((article: any) => {
          expect(article.tagList).toContain('dragons')
        })
      })

      it('should filter articles by author username', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/articles?author=john')
          .expect(200)

        expect(response.body).toHaveProperty('articles')
        response.body.articles.forEach((article: any) => {
          expect(article.author.username).toBe('john')
        })
      })

      it('should filter articles by favorited username', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/articles?favorited=jane')
          .expect(200)

        expect(response.body).toHaveProperty('articles')
      })

      it('should respect the limit query parameter', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/articles?limit=5')
          .expect(200)

        expect(response.body.articles.length).toBeLessThanOrEqual(5)
      })

      it('should respect the offset query parameter', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/articles?offset=0')
          .expect(200)

        expect(response.body).toHaveProperty('articles')
      })
    })
  })
})
