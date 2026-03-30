import { Body, Controller, Put, Req, UseGuards } from '@nestjs/common'
import { UpdateUserService } from './updateuser.service.js'
import { UpdateUserDto } from './dto/update-user.dto.js'
import { AuthGuard } from '../auth/auth.guard.js'

@Controller('api/user')
export class UpdateUserController {
  constructor(private readonly updateUserService: UpdateUserService) {}

  @Put()
  @UseGuards(AuthGuard)
  async updateUser(@Req() req: any, @Body() body: UpdateUserDto) {
    return this.updateUserService.updateUser(req.user.id, body.user)
  }
}
