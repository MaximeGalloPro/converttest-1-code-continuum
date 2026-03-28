import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/Comment/GetCommentsListController.php

describe('GetCommentsListController (e2e)', () => {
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

  describe('GET /api/articles/{slug}/comments', () => {
    describe('happy path', () => {
      it('should return all comments for a given article slug', async () => {
        const slug = 'how-to-train-your-dragon'

        const response = await request(app.getHttpServer())
          .get(`/api/articles/${slug}/comments`)
          .expect(200)

        expect(response.body).toHaveProperty('comments')
        expect(Array.isArray(response.body.comments)).toBe(true)
      })

      it('should return comments with correct structure', async () => {
        const slug = 'how-to-train-your-dragon'

        const response = await request(app.getHttpServer())
          .get(`/api/articles/${slug}/comments`)
          .expect(200)

        if (response.body.comments.length > 0) {
          const comment = response.body.comments[0]
          expect(comment).toMatchObject({
            id: expect.any(Number),
            body: expect.any(String),
            createdAt: expect.any(String),
            updatedAt: expect.any(String),
            author: expect.objectContaining({
              username: expect.any(String),
              bio: expect.anything(),
              image: expect.anything(),
              following: expect.any(Boolean),
            }),
          })
        }
      })

      it('should be accessible without authentication (public endpoint)', async () => {
        const slug = 'how-to-train-your-dragon'

        await request(app.getHttpServer())
          .get(`/api/articles/${slug}/comments`)
          .expect(200)
      })
    })

    describe('error cases', () => {
      it('should return 404 when the article slug does not exist', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/articles/non-existent-article-slug/comments')
          .expect(404)

        expect(response.body).toHaveProperty('errors')
      })
    })
  })
})
