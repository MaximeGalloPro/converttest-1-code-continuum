import { Module } from '@nestjs/common'
import { DeleteCommentController } from './deletecomment.controller.js'
import { DeleteCommentService } from './deletecomment.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Module({
  controllers: [DeleteCommentController],
  providers: [DeleteCommentService, AuthGuard],
})
export class DeleteCommentModule {}
