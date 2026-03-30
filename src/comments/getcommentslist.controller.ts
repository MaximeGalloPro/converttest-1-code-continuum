import { Controller, Get, Param, Req } from '@nestjs/common'
import { GetCommentsListService } from './getcommentslist.service.js'

@Controller('api/articles')
export class GetCommentsListController {
  constructor(private readonly getCommentsListService: GetCommentsListService) {}

  @Get(':slug/comments')
  async invoke(@Param('slug') slug: string, @Req() req: any) {
    const currentUserId = req.user?.id
    const comments = await this.getCommentsListService.getCommentsList(slug, currentUserId)

    return { comments }
  }
}
