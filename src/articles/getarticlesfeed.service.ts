import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class GetArticlesFeedService {
  constructor(private readonly prisma: PrismaService) {}

  async getArticlesFeedCount(userId: number): Promise<number> {
    return this.prisma.article.count({
      where: {
        author: {
          followers: {
            some: { id: userId },
          },
        },
      },
    })
  }

  async getArticlesFeed(userId: number, offset: number, limit: number) {
    const articles = await this.prisma.article.findMany({
      where: {
        author: {
          followers: {
            some: { id: userId },
          },
        },
      },
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          include: {
            followers: { where: { id: userId } },
          },
        },
        tags: true,
        favoritedBy: { where: { id: userId } },
        _count: {
          select: { favoritedBy: true },
        },
      },
    })

    return articles.map((article) => {
      const isFollowing = article.author.followers.some((f: any) => f.id === userId)
      const isFavorited = article.favoritedBy.some((u: any) => u.id === userId)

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
    })
  }
}
