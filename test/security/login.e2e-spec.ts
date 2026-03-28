import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/Security/LoginController.php

describe('LoginController (e2e)', () => {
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

  describe('POST /api/users/login', () => {
    describe('happy path', () => {
      it('should login with valid credentials and return a JWT token', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/users/login')
          .send({
            user: {
              email: 'jake@example.com',
              password: 'jakejake',
            },
          })
          .expect(200)

        expect(response.body).toHaveProperty('user')
        expect(response.body.user).toMatchObject({
          email: 'jake@example.com',
          username: expect.any(String),
          token: expect.any(String),
          bio: expect.anything(),
          image: expect.anything(),
        })
        expect(response.body.user.token.length).toBeGreaterThan(0)
      })
    })

    describe('error cases', () => {
      it('should return 401 when password is incorrect', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/users/login')
          .send({
            user: {
              email: 'jake@example.com',
              password: 'wrongpassword',
            },
          })
          .expect(401)

        expect(response.body).toHaveProperty('errors')
      })

      it('should return 401 when email does not exist', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/users/login')
          .send({
            user: {
              email: 'nonexistent@example.com',
              password: 'somepassword',
            },
          })
          .expect(401)

        expect(response.body).toHaveProperty('errors')
      })

      it('should return 422 when email is missing', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/users/login')
          .send({
            user: {
              password: 'password123',
            },
          })
          .expect(422)

        expect(response.body).toHaveProperty('errors')
        expect(response.body.errors).toHaveProperty('email')
      })

      it('should return 422 when password is missing', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/users/login')
          .send({
            user: {
              email: 'jake@example.com',
            },
          })
          .expect(422)

        expect(response.body).toHaveProperty('errors')
        expect(response.body.errors).toHaveProperty('password')
      })
    })
  })
})
