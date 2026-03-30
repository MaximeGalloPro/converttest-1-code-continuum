import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common'
import { GetArticlesFeedService } from './getarticlesfeed.service.js'
import { GetArticlesFeedDto } from './dto/get-articles-feed.dto.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Controller('api/articles')
@UseGuards(AuthGuard)
export class GetArticlesFeedController {
  constructor(private readonly getArticlesFeedService: GetArticlesFeedService) {}

  @Get('feed')
  async invoke(@Query() query: GetArticlesFeedDto, @Req() req: any) {
    const currentUser = req.user
    const offset = Number(query.offset ?? 0)
    const limit = Number(query.limit ?? 20)

    const [articlesCount, articles] = await Promise.all([
      this.getArticlesFeedService.getArticlesFeedCount(currentUser.id),
      this.getArticlesFeedService.getArticlesFeed(currentUser.id, offset, limit),
    ])

    return {
      articles,
      articlesCount,
    }
  }
}
