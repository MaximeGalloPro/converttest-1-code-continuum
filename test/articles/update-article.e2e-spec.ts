import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/Article/UpdateArticleController.php

describe('UpdateArticleController (e2e)', () => {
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

  describe('PUT /api/articles/{slug}', () => {
    describe('happy path', () => {
      it('should update the article title and return updated article data', async () => {
        const authorToken = 'valid-author-jwt-token'
        const slug = 'article-to-update'

        const response = await request(app.getHttpServer())
          .put(`/api/articles/${slug}`)
          .set('Authorization', `Token ${authorToken}`)
          .send({
            article: {
              title: 'Updated Title',
            },
          })
          .expect(200)

        expect(response.body).toHaveProperty('article')
        expect(response.body.article.title).toBe('Updated Title')
        expect(response.body.article).toMatchObject({
          slug: expect.any(String),
          title: 'Updated Title',
          description: expect.any(String),
          body: expect.any(String),
          updatedAt: expect.any(String),
        })
      })

      it('should partially update the article (only body)', async () => {
        const authorToken = 'valid-author-jwt-token'
        const slug = 'article-to-update'

        const response = await request(app.getHttpServer())
          .put(`/api/articles/${slug}`)
          .set('Authorization', `Token ${authorToken}`)
          .send({
            article: {
              body: 'Updated body content',
            },
          })
          .expect(200)

        expect(response.body.article.body).toBe('Updated body content')
      })
    })

    describe('error cases', () => {
      it('should return 401 when no authorization token is provided', async () => {
        const response = await request(app.getHttpServer())
          .put('/api/articles/some-article')
          .send({ article: { title: 'New title' } })
          .expect(401)

        expect(response.body).toHaveProperty('errors')
      })

      it('should return 403 when the requester is not the article author', async () => {
        const otherUserToken = 'valid-other-user-jwt-token'
        const slug = 'article-owned-by-someone-else'

        const response = await request(app.getHttpServer())
          .put(`/api/articles/${slug}`)
          .set('Authorization', `Token ${otherUserToken}`)
          .send({ article: { title: 'Hacked title' } })
          .expect(403)

        expect(response.body).toHaveProperty('errors')
      })

      it('should return 404 when the article slug does not exist', async () => {
        const authorToken = 'valid-author-jwt-token'

        const response = await request(app.getHttpServer())
          .put('/api/articles/non-existent-slug')
          .set('Authorization', `Token ${authorToken}`)
          .send({ article: { title: 'New title' } })
          .expect(404)

        expect(response.body).toHaveProperty('errors')
      })
    })
  })
})
