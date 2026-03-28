import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/Profile/UnfollowProfileController.php

describe('UnfollowProfileController (e2e)', () => {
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

  describe('DELETE /api/profiles/{username}/follow', () => {
    describe('happy path', () => {
      it('should unfollow a user and return the updated profile with following=false', async () => {
        const token = 'valid-jwt-token'
        const username = 'jake'

        const response = await request(app.getHttpServer())
          .delete(`/api/profiles/${username}/follow`)
          .set('Authorization', `Token ${token}`)
          .expect(200)

        expect(response.body).toHaveProperty('profile')
        expect(response.body.profile).toMatchObject({
          username,
          bio: expect.anything(),
          image: expect.anything(),
          following: false,
        })
      })
    })

    describe('error cases', () => {
      it('should return 401 when no authorization token is provided', async () => {
        const response = await request(app.getHttpServer())
          .delete('/api/profiles/jake/follow')
          .expect(401)

        expect(response.body).toHaveProperty('errors')
      })

      it('should return 404 when the username does not exist', async () => {
        const token = 'valid-jwt-token'

        const response = await request(app.getHttpServer())
          .delete('/api/profiles/non-existent-user/follow')
          .set('Authorization', `Token ${token}`)
          .expect(404)

        expect(response.body).toHaveProperty('errors')
      })
    })
  })
})
