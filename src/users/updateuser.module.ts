import { Module } from '@nestjs/common'
import { UpdateUserController } from './updateuser.controller.js'
import { UpdateUserService } from './updateuser.service.js'
import { AuthGuard } from '../auth/auth.guard.js'
import { PrismaModule } from '../prisma/prisma.module.js'

@Module({
  imports: [PrismaModule],
  controllers: [UpdateUserController],
  providers: [UpdateUserService, AuthGuard],
})
export class UpdateUserModule {}
