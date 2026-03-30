import {
  Controller,
  Delete,
  Param,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common'
import { UnfavoriteArticleService } from './unfavoritearticle.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Controller('api/articles')
export class UnfavoriteArticleController {
  constructor(private readonly unfavoriteArticleService: UnfavoriteArticleService) {}

  @Delete(':slug/favorite')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async unfavorite(@Param('slug') slug: string, @Req() req: any) {
    return this.unfavoriteArticleService.unfavorite(slug, req.user.id)
  }
}
