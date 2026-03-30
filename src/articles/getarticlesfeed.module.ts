import { Module } from '@nestjs/common'
import { GetArticlesFeedController } from './getarticlesfeed.controller.js'
import { GetArticlesFeedService } from './getarticlesfeed.service.js'
import { PrismaModule } from '../prisma/prisma.module.js'

@Module({
  imports: [PrismaModule],
  controllers: [GetArticlesFeedController],
  providers: [GetArticlesFeedService],
})
export class GetArticlesFeedModule {}
