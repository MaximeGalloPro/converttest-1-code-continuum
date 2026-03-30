import { Module } from '@nestjs/common'
import { GetUserController } from './getuser.controller.js'
import { GetUserService } from './getuser.service.js'
import { AuthGuard } from '../auth/auth.guard.js'
import { PrismaModule } from '../prisma/prisma.module.js'

@Module({
  imports: [PrismaModule],
  controllers: [GetUserController],
  providers: [GetUserService, AuthGuard],
})
export class GetUserModule {}
