import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common'
import { GetProfileService } from './getprofile.service.js'
import { OptionalAuthGuard } from '../auth/optional-auth.guard.js'

@Controller('api/profiles')
export class GetProfileController {
  constructor(private readonly getProfileService: GetProfileService) {}

  @Get(':username')
  @UseGuards(OptionalAuthGuard)
  async getProfile(@Param('username') username: string, @Req() req: any) {
    const currentUserId: number | null = req.user?.id ?? null
    return this.getProfileService.getProfile(username, currentUserId)
  }
}
