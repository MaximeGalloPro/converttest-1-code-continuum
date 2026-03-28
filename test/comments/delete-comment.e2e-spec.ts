import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Test } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'

// Source: /input/src/Controller/Comment/DeleteCommentController.php

describe('DeleteCommentController (e2e)', () => {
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

  describe('DELETE /api/articles/{slug}/comments/{id}', () => {
    describe('happy path', () => {
      it('should delete a comment and return 204 when the requester is the comment author', async () => {
        const authorToken = 'valid-author-jwt-token'
        const slug = 'how-to-train-your-dragon'
        const commentId = 1

        await request(app.getHttpServer())
          .delete(`/api/articles/${slug}/comments/${commentId}`)
          .set('Authorization', `Token ${authorToken}`)
          .expect(204)
      })
    })

    describe('error cases', () => {
      it('should return 401 when no authorization token is provided', async () => {
        const response = await request(app.getHttpServer())
          .delete('/api/articles/some-article/comments/1')
          .expect(401)

        expect(response.body).toHaveProperty('errors')
      })

      it('should return 403 when the requester is not the comment author', async () => {
        const otherUserToken = 'valid-other-user-jwt-token'
        const slug = 'some-article'
        const commentId = 1

        const response = await request(app.getHttpServer())
          .delete(`/api/articles/${slug}/comments/${commentId}`)
          .set('Authorization', `Token ${otherUserToken}`)
          .expect(403)

        expect(response.body).toHaveProperty('errors')
      })

      it('should return 404 when the comment does not exist', async () => {
        const authorToken = 'valid-author-jwt-token'

        const response = await request(app.getHttpServer())
          .delete('/api/articles/some-article/comments/99999')
          .set('Authorization', `Token ${authorToken}`)
          .expect(404)

        expect(response.body).toHaveProperty('errors')
      })

      it('should return 404 when the article slug does not exist', async () => {
        const authorToken = 'valid-author-jwt-token'

        const response = await request(app.getHttpServer())
          .delete('/api/articles/non-existent-slug/comments/1')
          .set('Authorization', `Token ${authorToken}`)
          .expect(404)

        expect(response.body).toHaveProperty('errors')
      })
    })
  })
})
