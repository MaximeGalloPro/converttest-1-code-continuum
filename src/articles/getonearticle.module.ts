import { Module } from '@nestjs/common'
import { GetOneArticleController } from './getonearticle.controller.js'
import { GetOneArticleService } from './getonearticle.service.js'

@Module({
  controllers: [GetOneArticleController],
  providers: [GetOneArticleService],
})
export class GetOneArticleModule {}
