import { Module } from '@nestjs/common'
import { GetProfileController } from './getprofile.controller.js'
import { GetProfileService } from './getprofile.service.js'
import { OptionalAuthGuard } from '../auth/optional-auth.guard.js'

@Module({
  controllers: [GetProfileController],
  providers: [GetProfileService, OptionalAuthGuard],
})
export class GetProfileModule {}
