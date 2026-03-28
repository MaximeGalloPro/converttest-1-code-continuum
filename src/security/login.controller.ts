import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common'
import { LoginDto } from './dto/login.dto.js'
import { LoginService } from './login.service.js'

@Controller('api/users')
export class LoginController {
  constructor(private readonly loginService: LoginService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: LoginDto) {
    return this.loginService.login(body.user.email, body.user.password)
  }
}
