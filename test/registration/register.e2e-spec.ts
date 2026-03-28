import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/Registration/RegisterController.php

describe('RegisterController (e2e)', () => {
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

  describe('POST /api/users', () => {
    describe('happy path', () => {
      it('should register a new user and return 201 with user data including token', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/users')
          .send({
            user: {
              username: 'newuser',
              email: 'newuser@example.com',
              password: 'password123',
            },
          })
          .expect(201)

        expect(response.body).toHaveProperty('user')
        expect(response.body.user).toMatchObject({
          email: 'newuser@example.com',
          username: 'newuser',
          token: expect.any(String),
          bio: expect.anything(),
          image: expect.anything(),
        })
        expect(response.body.user.token.length).toBeGreaterThan(0)
      })
    })

    describe('error cases', () => {
      it('should return 422 when email is already taken', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/users')
          .send({
            user: {
              username: 'anotheruser',
              email: 'existing@example.com',
              password: 'password123',
            },
          })
          .expect(422)

        expect(response.body).toHaveProperty('errors')
        expect(response.body.errors).toHaveProperty('email')
      })

      it('should return 422 when username is already taken', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/users')
          .send({
            user: {
              username: 'existinguser',
              email: 'new@example.com',
              password: 'password123',
            },
          })
          .expect(422)

        expect(response.body).toHaveProperty('errors')
        expect(response.body.errors).toHaveProperty('username')
      })

      it('should return 422 when email is missing', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/users')
          .send({
            user: {
              username: 'newuser',
              password: 'password123',
            },
          })
          .expect(422)

        expect(response.body).toHaveProperty('errors')
        expect(response.body.errors).toHaveProperty('email')
      })

      it('should return 422 when password is missing', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/users')
          .send({
            user: {
              username: 'newuser',
              email: 'test@example.com',
            },
          })
          .expect(422)

        expect(response.body).toHaveProperty('errors')
        expect(response.body.errors).toHaveProperty('password')
      })

      it('should return 422 when email format is invalid', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/users')
          .send({
            user: {
              username: 'newuser',
              email: 'not-an-email',
              password: 'password123',
            },
          })
          .expect(422)

        expect(response.body).toHaveProperty('errors')
        expect(response.body.errors).toHaveProperty('email')
      })
    })
  })
})
