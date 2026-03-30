import { Controller, Put, Param, Body, Req, UseGuards } from '@nestjs/common'
import { UpdateArticleService } from './updatearticle.service.js'
import { UpdateArticleDto } from './dto/update-article.dto.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Controller('api/articles')
export class UpdateArticleController {
  constructor(private readonly updateArticleService: UpdateArticleService) {}

  @Put(':slug')
  @UseGuards(AuthGuard)
  async invoke(
    @Param('slug') slug: string,
    @Body() body: UpdateArticleDto,
    @Req() req: any,
  ) {
    const article = await this.updateArticleService.updateArticle(
      slug,
      req.user.id,
      body.article ?? {},
    )
    return { article }
  }
}
