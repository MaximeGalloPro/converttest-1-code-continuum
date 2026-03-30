import { Module } from '@nestjs/common'
import { APP_FILTER, APP_PIPE } from '@nestjs/core'
import { PrismaModule } from './prisma/prisma.module.js'
import { LoginModule } from './security/login.module.js'
import { GetTagsListModule } from './tags/gettagslist.module.js'
import { FollowProfileModule } from './profiles/followprofile.module.js'
import { GetProfileModule } from './profiles/getprofile.module.js'
import { UnfollowProfileModule } from './profiles/unfollowprofile.module.js'
import { RegisterModule } from './registration/register.module.js'
import { GetUserModule } from './users/getuser.module.js'
import { UpdateUserModule } from './users/updateuser.module.js'
import { DeleteArticleModule } from './articles/deletearticle.module.js'
import { GetArticlesListModule } from './articles/getarticleslist.module.js'
import { GetOneArticleModule } from './articles/getonearticle.module.js'
import { UpdateArticleModule } from './articles/updatearticle.module.js'
import { CreateArticleModule } from './articles/createarticle.module.js'
import { FavoriteArticleModule } from './articles/favoritearticle.module.js'
import { UnfavoriteArticleModule } from './articles/unfavoritearticle.module.js'
import { GetArticlesFeedModule } from './articles/getarticlesfeed.module.js'
import { DeleteCommentModule } from './comments/deletecomment.module.js'
import { GetCommentsListModule } from './comments/getcommentslist.module.js'
import { CreateCommentModule } from './comments/createcomment.module.js'
import { HttpExceptionFilter } from './filters/validation-exception.filter.js'
import { CustomValidationPipe } from './pipes/validation.pipe.js'

@Module({
  imports: [PrismaModule, LoginModule, GetTagsListModule, FollowProfileModule, GetProfileModule, UnfollowProfileModule, RegisterModule, GetUserModule, UpdateUserModule, DeleteArticleModule, GetArticlesListModule, GetArticlesFeedModule, GetOneArticleModule, UpdateArticleModule, CreateArticleModule, FavoriteArticleModule, UnfavoriteArticleModule, DeleteCommentModule, GetCommentsListModule, CreateCommentModule],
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
