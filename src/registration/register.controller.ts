import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common'
import { RegisterDto } from './dto/register.dto.js'
import { RegisterService } from './register.service.js'

@Controller('api/users')
export class RegisterController {
  constructor(private readonly registerService: RegisterService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() body: RegisterDto) {
    return this.registerService.register(body.user.email, body.user.username, body.user.password)
  }
}
