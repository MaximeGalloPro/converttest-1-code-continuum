import { Module } from '@nestjs/common'
import { UpdateArticleController } from './updatearticle.controller.js'
import { UpdateArticleService } from './updatearticle.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Module({
  controllers: [UpdateArticleController],
  providers: [UpdateArticleService, AuthGuard],
})
export class UpdateArticleModule {}
