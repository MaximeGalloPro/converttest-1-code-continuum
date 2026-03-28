import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/User/GetUserController.php

describe('GetUserController (e2e)', () => {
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

  describe('GET /api/user', () => {
    describe('happy path', () => {
      it('should return the currently authenticated user profile with token', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .get('/api/user')
          .set('Authorization', `Token ${token}`)
          .expect(200)

        expect(response.body).toHaveProperty('user')
        expect(response.body.user).toMatchObject({
          email: expect.any(String),
          username: expect.any(String),
          token: expect.any(String),
          bio: expect.anything(),
          image: expect.anything(),
        })
      })
    })

    describe('error cases', () => {
      it('should return 401 when no authorization token is provided', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/user')
          .expect(401)

        expect(response.body).toHaveProperty('errors')
      })

      it('should return 401 when an invalid token is provided', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/user')
          .set('Authorization', 'Token this-is-an-invalid-token')
          .expect(401)

        expect(response.body).toHaveProperty('errors')
      })
    })
  })
})
