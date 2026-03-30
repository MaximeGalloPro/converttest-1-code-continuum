import {
  Controller,
  Post,
  Param,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common'
import { FavoriteArticleService } from './favoritearticle.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Controller('api/articles')
export class FavoriteArticleController {
  constructor(private readonly favoriteArticleService: FavoriteArticleService) {}

  @Post(':slug/favorite')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async favorite(@Param('slug') slug: string, @Req() req: any) {
    return this.favoriteArticleService.favorite(slug, req.user.id)
  }
}
