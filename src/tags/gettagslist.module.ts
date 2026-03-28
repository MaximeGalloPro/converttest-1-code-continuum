import { Module } from '@nestjs/common'
import { GetTagsListController } from './gettagslist.controller.js'
import { GetTagsListService } from './gettagslist.service.js'

@Module({
  controllers: [GetTagsListController],
  providers: [GetTagsListService],
})
export class GetTagsListModule {}
