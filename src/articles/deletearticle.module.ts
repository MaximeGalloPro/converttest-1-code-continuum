import { Module } from '@nestjs/common'
import { DeleteArticleController } from './deletearticle.controller.js'
import { DeleteArticleService } from './deletearticle.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Module({
  controllers: [DeleteArticleController],
  providers: [DeleteArticleService, AuthGuard],
})
export class DeleteArticleModule {}
