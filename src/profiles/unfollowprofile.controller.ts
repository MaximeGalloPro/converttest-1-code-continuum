import {
  Controller,
  Delete,
  Param,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common'
import { UnfollowProfileService } from './unfollowprofile.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Controller('api/profiles')
export class UnfollowProfileController {
  constructor(private readonly unfollowProfileService: UnfollowProfileService) {}

  @Delete(':username/follow')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async unfollow(@Param('username') username: string, @Req() req: any) {
    return this.unfollowProfileService.unfollow(req.user.id, username)
  }
}
