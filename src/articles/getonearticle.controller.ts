import { Controller, Get, Param, Req } from '@nestjs/common'
import { GetOneArticleService } from './getonearticle.service.js'

@Controller('api/articles')
export class GetOneArticleController {
  constructor(private readonly getOneArticleService: GetOneArticleService) {}

  @Get(':slug')
  async invoke(@Param('slug') slug: string, @Req() req: any) {
    const currentUserId = req.user?.id

    const article = await this.getOneArticleService.getOneArticle(slug, currentUserId)

    return { article }
  }
}
