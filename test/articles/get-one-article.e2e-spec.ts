import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/Article/GetOneArticleController.php

describe('GetOneArticleController (e2e)', () => {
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

  describe('GET /api/articles/{slug}', () => {
    describe('happy path', () => {
      it('should return the article data for a valid slug', async () => {
        const slug = 'how-to-train-your-dragon'

        const response = await request(app.getHttpServer())
          .get(`/api/articles/${slug}`)
          .expect(200)

        expect(response.body).toHaveProperty('article')
        expect(response.body.article).toMatchObject({
          slug,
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
      })
    })

    describe('error cases', () => {
      it('should return 404 when the slug does not match any article', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/articles/non-existent-article-slug')
          .expect(404)

        expect(response.body).toHaveProperty('errors')
      })
    })
  })
})
