import { Module } from '@nestjs/common'
import { FollowProfileController } from './followprofile.controller.js'
import { FollowProfileService } from './followprofile.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Module({
  controllers: [FollowProfileController],
  providers: [FollowProfileService, AuthGuard],
})
export class FollowProfileModule {}
