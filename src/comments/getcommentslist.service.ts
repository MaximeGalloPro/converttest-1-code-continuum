import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class GetCommentsListService {
  constructor(private readonly prisma: PrismaService) {}

  async getCommentsList(slug: string, currentUserId?: number) {
    const article = await this.prisma.article.findUnique({
      where: { slug },
    })

    if (!article) {
      throw new NotFoundException({ errors: { article: ['not found'] } })
    }

    const comments = await this.prisma.comment.findMany({
      where: { articleId: article.id },
      include: {
        author: {
          include: {
            followers: currentUserId ? { where: { id: currentUserId } } : { take: 0 },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return comments.map((comment: any) => {
      const isFollowing = currentUserId
        ? comment.author.followers.some((f: any) => f.id === currentUserId)
        : false

      return {
        id: comment.id,
        body: comment.body,
        createdAt: comment.createdAt.toISOString(),
        updatedAt: comment.updatedAt.toISOString(),
        author: {
          username: comment.author.username,
          bio: comment.author.bio,
          image: comment.author.image,
          following: isFollowing,
        },
      }
    })
  }
}
