import {
  Controller,
  Delete,
  Param,
  ParseIntPipe,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common'
import { DeleteCommentService } from './deletecomment.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Controller('api/articles')
export class DeleteCommentController {
  constructor(private readonly deleteCommentService: DeleteCommentService) {}

  @Delete(':slug/comments/:id')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async invoke(
    @Param('slug') slug: string,
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
  ): Promise<void> {
    await this.deleteCommentService.deleteComment(slug, id, req.user.id)
  }
}
