import { Module } from '@nestjs/common'
import { UnfavoriteArticleController } from './unfavoritearticle.controller.js'
import { UnfavoriteArticleService } from './unfavoritearticle.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Module({
  controllers: [UnfavoriteArticleController],
  providers: [UnfavoriteArticleService, AuthGuard],
})
export class UnfavoriteArticleModule {}
