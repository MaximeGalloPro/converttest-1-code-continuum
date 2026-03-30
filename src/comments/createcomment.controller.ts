import {
  Controller,
  Post,
  Body,
  Param,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import { CreateCommentService } from './createcomment.service.js'
import { CreateCommentDto } from './dto/create-comment.dto.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Controller('api/articles')
export class CreateCommentController {
  constructor(private readonly createCommentService: CreateCommentService) {}

  @Post(':slug/comments')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async invoke(
    @Param('slug') slug: string,
    @Body() body: CreateCommentDto,
    @Req() req: any,
  ) {
    const comment = await this.createCommentService.createComment(
      slug,
      body.comment.body,
      req.user.id,
    )
    return { comment }
  }
}
