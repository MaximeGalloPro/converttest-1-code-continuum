import { Module } from '@nestjs/common'
import { CreateCommentController } from './createcomment.controller.js'
import { CreateCommentService } from './createcomment.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Module({
  controllers: [CreateCommentController],
  providers: [CreateCommentService, AuthGuard],
})
export class CreateCommentModule {}
