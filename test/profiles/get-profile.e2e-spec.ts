import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/Profile/GetProfileController.php

describe('GetProfileController (e2e)', () => {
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

  describe('GET /api/profiles/{username}', () => {
    describe('happy path', () => {
      it('should return the profile for a given username (public endpoint)', async () => {
        const username = 'jake'

        const response = await request(app.getHttpServer())
          .get(`/api/profiles/${username}`)
          .expect(200)

        expect(response.body).toHaveProperty('profile')
        expect(response.body.profile).toMatchObject({
          username,
          bio: expect.anything(),
          image: expect.anything(),
          following: expect.any(Boolean),
        })
      })

      it('should return following=false for unauthenticated requests', async () => {
        const username = 'jake'

        const response = await request(app.getHttpServer())
          .get(`/api/profiles/${username}`)
          .expect(200)

        expect(response.body.profile.following).toBe(false)
      })

      it('should return the correct following status for authenticated users', async () => {
        const token = 'valid-jwt-token'
        const username = 'jake'

        const response = await request(app.getHttpServer())
          .get(`/api/profiles/${username}`)
          .set('Authorization', `Token ${token}`)
          .expect(200)

        expect(response.body.profile).toHaveProperty('following')
        expect(typeof response.body.profile.following).toBe('boolean')
      })
    })

    describe('error cases', () => {
      it('should return 404 when the username does not exist', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/profiles/non-existent-user')
          .expect(404)

        expect(response.body).toHaveProperty('errors')
      })
    })
  })
})
