import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class FavoriteArticleService {
  constructor(private readonly prisma: PrismaService) {}

  async favorite(slug: string, currentUserId: number) {
    const article = await this.prisma.article.findUnique({
      where: { slug },
    })

    if (!article) {
      throw new NotFoundException({ errors: { article: ['not found'] } })
    }

    await this.prisma.user.update({
      where: { id: currentUserId },
      data: {
        favorites: {
          connect: { id: article.id },
        },
      },
    })

    const updatedArticle = await this.prisma.article.findUnique({
      where: { slug },
      include: {
        author: {
          include: {
            followers: { where: { id: currentUserId } },
          },
        },
        tags: true,
        favoritedBy: { where: { id: currentUserId } },
        _count: {
          select: { favoritedBy: true },
        },
      },
    })

    const isFollowing = updatedArticle!.author.followers.some(
      (f: any) => f.id === currentUserId,
    )

    return {
      article: {
        slug: updatedArticle!.slug,
        title: updatedArticle!.title,
        description: updatedArticle!.description,
        body: updatedArticle!.body,
        tagList: updatedArticle!.tags.map((t: any) => t.name),
        createdAt: updatedArticle!.createdAt.toISOString(),
        updatedAt: updatedArticle!.updatedAt.toISOString(),
        favorited: true,
        favoritesCount: (updatedArticle as any)._count.favoritedBy,
        author: {
          username: updatedArticle!.author.username,
          bio: updatedArticle!.author.bio,
          image: updatedArticle!.author.image,
          following: isFollowing,
        },
      },
    }
  }
}
