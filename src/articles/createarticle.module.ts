import { Module } from '@nestjs/common'
import { CreateArticleController } from './createarticle.controller.js'
import { CreateArticleService } from './createarticle.service.js'

@Module({
  controllers: [CreateArticleController],
  providers: [CreateArticleService],
})
export class CreateArticleModule {}
