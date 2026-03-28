import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/Comment/CreateCommentController.php

describe('CreateCommentController (e2e)', () => {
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

  describe('POST /api/articles/{slug}/comments', () => {
    describe('happy path', () => {
      it('should create a comment on an article and return 201 with comment data', async () => {
        const token = 'valid-jwt-token'
        const slug = 'how-to-train-your-dragon'

        const response = await request(app.getHttpServer())
          .post(`/api/articles/${slug}/comments`)
          .set('Authorization', `Token ${token}`)
          .send({
            comment: {
              body: 'It takes a Jacobian',
            },
          })
          .expect(201)

        expect(response.body).toHaveProperty('comment')
        expect(response.body.comment).toMatchObject({
          id: expect.any(Number),
          body: 'It takes a Jacobian',
          createdAt: expect.any(String),
          updatedAt: expect.any(String),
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
      it('should return 401 when no authorization token is provided', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/articles/some-article/comments')
          .send({ comment: { body: 'A comment' } })
          .expect(401)

        expect(response.body).toHaveProperty('errors')
      })

      it('should return 422 when body is missing', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .post('/api/articles/how-to-train-your-dragon/comments')
          .set('Authorization', `Token ${token}`)
          .send({ comment: {} })
          .expect(422)

        expect(response.body).toHaveProperty('errors')
        expect(response.body.errors).toHaveProperty('body')
      })

      it('should return 404 when the article slug does not exist', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .post('/api/articles/non-existent-slug/comments')
          .set('Authorization', `Token ${token}`)
          .send({ comment: { body: 'A comment' } })
          .expect(404)

        expect(response.body).toHaveProperty('errors')
      })
    })
  })
})
