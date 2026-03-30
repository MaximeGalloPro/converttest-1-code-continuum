import { Module } from '@nestjs/common'
import { GetArticlesListController } from './getarticleslist.controller.js'
import { GetArticlesListService } from './getarticleslist.service.js'

@Module({
  controllers: [GetArticlesListController],
  providers: [GetArticlesListService],
})
export class GetArticlesListModule {}
