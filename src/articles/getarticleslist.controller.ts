import { Controller, Get, Query } from '@nestjs/common'
import { GetArticlesListService } from './getarticleslist.service.js'
import { GetArticlesListDto } from './dto/get-articles-list.dto.js'

@Controller('api/articles')
export class GetArticlesListController {
  constructor(private readonly getArticlesListService: GetArticlesListService) {}

  @Get()
  async invoke(@Query() query: GetArticlesListDto) {
    const { tag, author, favorited, limit = 20, offset = 0 } = query

    const [articlesCount, articles] = await Promise.all([
      this.getArticlesListService.getArticlesListCount(tag, author, favorited),
      this.getArticlesListService.getArticlesList(
        Number(offset),
        Number(limit),
        tag,
        author,
        favorited,
      ),
    ])

    return {
      articles,
      articlesCount,
    }
  }
}
