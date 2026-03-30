import { Module } from '@nestjs/common'
import { GetCommentsListController } from './getcommentslist.controller.js'
import { GetCommentsListService } from './getcommentslist.service.js'

@Module({
  controllers: [GetCommentsListController],
  providers: [GetCommentsListService],
})
export class GetCommentsListModule {}
