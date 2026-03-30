import { Controller, Post, Body, Req, UseGuards, HttpCode, HttpStatus } from '@nestjs/common'
import { CreateArticleService } from './createarticle.service.js'
import { CreateArticleDto } from './dto/create-article.dto.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Controller('api/articles')
export class CreateArticleController {
  constructor(private readonly createArticleService: CreateArticleService) {}

  @Post()
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async invoke(@Body() body: CreateArticleDto, @Req() req: any) {
    const article = await this.createArticleService.createArticle(req.user.id, body.article)
    return { article }
  }
}
