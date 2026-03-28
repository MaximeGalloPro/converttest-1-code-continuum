import { Module } from '@nestjs/common'
import { APP_FILTER, APP_PIPE } from '@nestjs/core'
import { PrismaModule } from './prisma/prisma.module.js'
import { LoginModule } from './security/login.module.js'
import { GetTagsListModule } from './tags/gettagslist.module.js'
import { FollowProfileModule } from './profiles/followprofile.module.js'
import { GetProfileModule } from './profiles/getprofile.module.js'
import { UnfollowProfileModule } from './profiles/unfollowprofile.module.js'
import { RegisterModule } from './registration/register.module.js'
import { HttpExceptionFilter } from './filters/validation-exception.filter.js'
import { CustomValidationPipe } from './pipes/validation.pipe.js'

@Module({
  imports: [PrismaModule, LoginModule, GetTagsListModule, FollowProfileModule, GetProfileModule, UnfollowProfileModule, RegisterModule],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_PIPE,
      useClass: CustomValidationPipe,
    },
  ],
})
export class AppModule {}
