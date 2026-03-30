import { Controller, Get, Req, UseGuards } from '@nestjs/common'
import { GetUserService } from './getuser.service.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Controller('api/user')
export class GetUserController {
  constructor(private readonly getUserService: GetUserService) {}

  @Get()
  @UseGuards(AuthGuard)
  async getUser(@Req() req: any) {
    return this.getUserService.getCurrentUser(req.user)
  }
}
