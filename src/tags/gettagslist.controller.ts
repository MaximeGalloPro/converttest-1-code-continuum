import { Controller, Get } from '@nestjs/common'
import { GetTagsListService } from './gettagslist.service.js'

@Controller('api/tags')
export class GetTagsListController {
  constructor(private readonly getTagsListService: GetTagsListService) {}

  @Get()
  async invoke(): Promise<{ tags: string[] }> {
    const tags = await this.getTagsListService.findAll()
    return { tags }
  }
}
