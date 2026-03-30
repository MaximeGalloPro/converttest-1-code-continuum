import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class GetOneArticleService {
  constructor(private readonly prisma: PrismaService) {}

  async getOneArticle(slug: string, currentUserId?: number) {
    const article = await this.prisma.article.findUnique({
      where: { slug },
      include: {
        author: {
          include: {
            followers: currentUserId ? { where: { id: currentUserId } } : { take: 0 },
          },
        },
        tags: true,
        favoritedBy: currentUserId ? { where: { id: currentUserId } } : { take: 0 },
        _count: {
          select: { favoritedBy: true },
        },
      },
    })

    if (!article) {
      throw new NotFoundException({ errors: { article: ['not found'] } })
    }

    const isFollowing = currentUserId
      ? article.author.followers.some((f: any) => f.id === currentUserId)
      : false

    const isFavorited = currentUserId
      ? article.favoritedBy.some((u: any) => u.id === currentUserId)
      : false

    return {
      slug: article.slug,
      title: article.title,
      description: article.description,
      body: article.body,
      tagList: article.tags.map((t: any) => t.name),
      createdAt: article.createdAt.toISOString(),
      updatedAt: article.updatedAt.toISOString(),
      favorited: isFavorited,
      favoritesCount: (article as any)._count.favoritedBy,
      author: {
        username: article.author.username,
        bio: article.author.bio,
        image: article.author.image,
        following: isFollowing,
      },
    }
  }
}
