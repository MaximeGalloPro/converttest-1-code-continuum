import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/User/UpdateUserController.php

describe('UpdateUserController (e2e)', () => {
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

  describe('PUT /api/user', () => {
    describe('happy path', () => {
      it('should update the user email and return the updated user data', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .put('/api/user')
          .set('Authorization', `Token ${token}`)
          .send({
            user: {
              email: 'newemail@example.com',
            },
          })
          .expect(200)

        expect(response.body).toHaveProperty('user')
        expect(response.body.user.email).toBe('newemail@example.com')
        expect(response.body.user).toMatchObject({
          email: 'newemail@example.com',
          username: expect.any(String),
          token: expect.any(String),
          bio: expect.anything(),
          image: expect.anything(),
        })
      })

      it('should update the user bio', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .put('/api/user')
          .set('Authorization', `Token ${token}`)
          .send({
            user: {
              bio: 'I like to skateboard',
            },
          })
          .expect(200)

        expect(response.body.user.bio).toBe('I like to skateboard')
      })

      it('should update the user image', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .put('/api/user')
          .set('Authorization', `Token ${token}`)
          .send({
            user: {
              image: 'https://example.com/avatar.png',
            },
          })
          .expect(200)

        expect(response.body.user.image).toBe('https://example.com/avatar.png')
      })

      it('should update the user password', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .put('/api/user')
          .set('Authorization', `Token ${token}`)
          .send({
            user: {
              password: 'newpassword123',
            },
          })
          .expect(200)

        expect(response.body).toHaveProperty('user')
      })
    })

    describe('error cases', () => {
      it('should return 401 when no authorization token is provided', async () => {
        const response = await request(app.getHttpServer())
          .put('/api/user')
          .send({ user: { email: 'test@example.com' } })
          .expect(401)

        expect(response.body).toHaveProperty('errors')
      })

      it('should return 422 when email format is invalid', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .put('/api/user')
          .set('Authorization', `Token ${token}`)
          .send({
            user: {
              email: 'not-a-valid-email',
            },
          })
          .expect(422)

        expect(response.body).toHaveProperty('errors')
        expect(response.body.errors).toHaveProperty('email')
      })

      it('should return 422 when image is not a valid URL', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .put('/api/user')
          .set('Authorization', `Token ${token}`)
          .send({
            user: {
              image: 'not-a-valid-url',
            },
          })
          .expect(422)

        expect(response.body).toHaveProperty('errors')
        expect(response.body.errors).toHaveProperty('image')
      })

      it('should return 422 when username exceeds 20 characters', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .put('/api/user')
          .set('Authorization', `Token ${token}`)
          .send({
            user: {
              username: 'thisusernameiswaytoolongtobevalid',
            },
          })
          .expect(422)

        expect(response.body).toHaveProperty('errors')
        expect(response.body.errors).toHaveProperty('username')
      })
    })
  })
})
