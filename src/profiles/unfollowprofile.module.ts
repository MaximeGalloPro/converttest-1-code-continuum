import { Module } from '@nestjs/common'
import { UnfollowProfileController } from './unfollowprofile.controller.js'
import { UnfollowProfileService } from './unfollowprofile.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Module({
  controllers: [UnfollowProfileController],
  providers: [UnfollowProfileService, AuthGuard],
})
export class UnfollowProfileModule {}
