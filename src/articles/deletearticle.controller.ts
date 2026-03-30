import {
  Controller,
  Delete,
  Param,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common'
import { DeleteArticleService } from './deletearticle.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Controller('api/articles')
export class DeleteArticleController {
  constructor(private readonly deleteArticleService: DeleteArticleService) {}

  @Delete(':slug')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async invoke(@Param('slug') slug: string, @Req() req: any): Promise<void> {
    await this.deleteArticleService.deleteArticle(slug, req.user.id)
  }
}
