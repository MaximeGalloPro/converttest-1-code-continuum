import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class CreateCommentService {
  constructor(private readonly prisma: PrismaService) {}

  async createComment(slug: string, body: string, authorId: number) {
    const article = await this.prisma.article.findUnique({ where: { slug } })

    if (!article) {
      throw new NotFoundException({ errors: { article: ['not found'] } })
    }

    const comment = await this.prisma.comment.create({
      data: {
        body,
        articleId: article.id,
        authorId,
      },
      include: {
        author: {
          include: {
            followers: { where: { id: authorId } },
          },
        },
      },
    })

    const isFollowing = (comment.author as any).followers.some((f: any) => f.id === authorId)

    return {
      id: comment.id,
      body: comment.body,
      createdAt: comment.createdAt.toISOString(),
      updatedAt: comment.updatedAt.toISOString(),
      author: {
        username: (comment.author as any).username,
        bio: (comment.author as any).bio,
        image: (comment.author as any).image,
        following: isFollowing,
      },
    }
  }
}
