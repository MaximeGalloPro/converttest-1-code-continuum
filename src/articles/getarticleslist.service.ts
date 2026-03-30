import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class GetArticlesListService {
  constructor(private readonly prisma: PrismaService) {}

  private buildWhereClause(tag?: string, author?: string, favorited?: string) {
    const where: any = {}

    if (tag) {
      where.tags = {
        some: { name: tag },
      }
    }

    if (author) {
      where.author = {
        username: author,
      }
    }

    if (favorited) {
      where.favoritedBy = {
        some: { username: favorited },
      }
    }

    return where
  }

  async getArticlesListCount(
    tag?: string,
    author?: string,
    favorited?: string,
  ): Promise<number> {
    return this.prisma.article.count({
      where: this.buildWhereClause(tag, author, favorited),
    })
  }

  async getArticlesList(
    offset: number,
    limit: number,
    tag?: string,
    author?: string,
    favorited?: string,
    currentUserId?: number,
  ) {
    const articles = await this.prisma.article.findMany({
      where: this.buildWhereClause(tag, author, favorited),
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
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

    return articles.map((article) => {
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
    })
  }
}
