import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/Article/FavoriteArticleController.php

describe('FavoriteArticleController (e2e)', () => {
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

  describe('POST /api/articles/{slug}/favorite', () => {
    describe('happy path', () => {
      it('should favorite an article and return the updated article with favorited=true', async () => {
        const token = 'valid-jwt-token'
        const slug = 'how-to-train-your-dragon'

        const response = await request(app.getHttpServer())
          .post(`/api/articles/${slug}/favorite`)
          .set('Authorization', `Token ${token}`)
          .expect(200)

        expect(response.body).toHaveProperty('article')
        expect(response.body.article).toMatchObject({
          slug,
          favorited: true,
          favoritesCount: expect.any(Number),
        })
        expect(response.body.article.favoritesCount).toBeGreaterThan(0)
      })
    })

    describe('error cases', () => {
      it('should return 401 when no authorization token is provided', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/articles/some-article/favorite')
          .expect(401)

        expect(response.body).toHaveProperty('errors')
      })

      it('should return 404 when the article slug does not exist', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .post('/api/articles/non-existent-slug/favorite')
          .set('Authorization', `Token ${token}`)
          .expect(404)

        expect(response.body).toHaveProperty('errors')
      })
    })
  })
})
