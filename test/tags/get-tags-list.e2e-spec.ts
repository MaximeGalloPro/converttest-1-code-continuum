import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/Tag/GetTagsListController.php

describe('GetTagsListController (e2e)', () => {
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

  describe('GET /api/tags', () => {
    describe('happy path', () => {
      it('should return a list of all available tags', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/tags')
          .expect(200)

        expect(response.body).toHaveProperty('tags')
        expect(Array.isArray(response.body.tags)).toBe(true)
      })

      it('should return tags as an array of strings', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/tags')
          .expect(200)

        response.body.tags.forEach((tag: any) => {
          expect(typeof tag).toBe('string')
        })
      })

      it('should be accessible without authentication (public endpoint)', async () => {
        await request(app.getHttpServer())
          .get('/api/tags')
          .expect(200)
      })
    })
  })
})
