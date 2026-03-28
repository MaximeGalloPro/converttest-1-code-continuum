import {
  Controller,
  Post,
  Param,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common'
import { FollowProfileService } from './followprofile.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Controller('api/profiles')
export class FollowProfileController {
  constructor(private readonly followProfileService: FollowProfileService) {}

  @Post(':username/follow')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async follow(@Param('username') username: string, @Req() req: any) {
    return this.followProfileService.follow(req.user.id, username)
  }
}
