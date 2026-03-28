import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/Article/CreateArticleController.php

describe('CreateArticleController (e2e)', () => {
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

  describe('POST /api/articles', () => {
    describe('happy path', () => {
      it('should create a new article and return 201 with the article data', async () => {
        const token = 'valid-jwt-token'
        const articlePayload = {
          article: {
            title: 'How to train your dragon',
            description: 'Ever wonder how?',
            body: 'You have to believe',
            tagList: ['reactjs', 'angularjs', 'dragons'],
          },
        }

        const response = await request(app.getHttpServer())
          .post('/api/articles')
          .set('Authorization', `Token ${token}`)
          .send(articlePayload)
          .expect(201)

        expect(response.body).toHaveProperty('article')
        expect(response.body.article).toMatchObject({
          title: 'How to train your dragon',
          description: 'Ever wonder how?',
          body: 'You have to believe',
          slug: expect.any(String),
          tagList: expect.arrayContaining(['reactjs', 'angularjs', 'dragons']),
          author: expect.objectContaining({
            username: expect.any(String),
            bio: expect.anything(),
            image: expect.anything(),
            following: expect.any(Boolean),
          }),
          favorited: false,
          favoritesCount: 0,
          createdAt: expect.any(String),
          updatedAt: expect.any(String),
        })
      })

      it('should auto-generate a slug from the title', async () => {
        const token = 'valid-jwt-token'
        const response = await request(app.getHttpServer())
          .post('/api/articles')
          .set('Authorization', `Token ${token}`)
          .send({
            article: {
              title: 'Slug From Title',
              description: 'desc',
              body: 'body content',
            },
          })
          .expect(201)

        expect(response.body.article.slug).toMatch(/slug-from-title/)
      })
    })

    describe('error cases', () => {
      it('should return 401 when no authorization token is provided', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/articles')
          .send({
            article: {
              title: 'Test Article',
              description: 'desc',
              body: 'body',
            },
          })
          .expect(401)

        expect(response.body).toHaveProperty('errors')
      })

      it('should return 422 when title is missing', async () => {
        const token = 'valid-jwt-token'
        const response = await request(app.getHttpServer())
          .post('/api/articles')
          .set('Authorization', `Token ${token}`)
          .send({
            article: {
              description: 'desc',
              body: 'body',
            },
          })
          .expect(422)

        expect(response.body).toHaveProperty('errors')
        expect(response.body.errors).toHaveProperty('title')
      })

      it('should return 422 when description is missing', async () => {
        const token = 'valid-jwt-token'
        const response = await request(app.getHttpServer())
          .post('/api/articles')
          .set('Authorization', `Token ${token}`)
          .send({
            article: {
              title: 'Test',
              body: 'body',
            },
          })
          .expect(422)

        expect(response.body).toHaveProperty('errors')
        expect(response.body.errors).toHaveProperty('description')
      })

      it('should return 422 when body is missing', async () => {
        const token = 'valid-jwt-token'
        const response = await request(app.getHttpServer())
          .post('/api/articles')
          .set('Authorization', `Token ${token}`)
          .send({
            article: {
              title: 'Test',
              description: 'desc',
            },
          })
          .expect(422)

        expect(response.body).toHaveProperty('errors')
        expect(response.body.errors).toHaveProperty('body')
      })
    })
  })
})
