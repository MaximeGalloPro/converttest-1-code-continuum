import { Module } from '@nestjs/common'
import { FavoriteArticleController } from './favoritearticle.controller.js'
import { FavoriteArticleService } from './favoritearticle.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Module({
  controllers: [FavoriteArticleController],
  providers: [FavoriteArticleService, AuthGuard],
})
export class FavoriteArticleModule {}
