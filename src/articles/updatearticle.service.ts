import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class UpdateArticleService {
  constructor(private readonly prisma: PrismaService) {}

  async updateArticle(
    slug: string,
    currentUserId: number,
    data: { title?: string; description?: string; body?: string },
  ) {
    const article = await this.prisma.article.findUnique({ where: { slug } })

    if (!article) {
      throw new NotFoundException({ errors: { article: ['not found'] } })
    }

    if (article.authorId !== currentUserId) {
      throw new ForbiddenException({ errors: { article: ['not the author'] } })
    }

    const updated = await this.prisma.article.update({
      where: { slug },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.body !== undefined && { body: data.body }),
      },
      include: {
        author: true,
        tags: true,
        _count: { select: { favoritedBy: true } },
      },
    })

    return {
      slug: updated.slug,
      title: updated.title,
      description: updated.description,
      body: updated.body,
      tagList: updated.tags.map((t: any) => t.name),
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
      favorited: false,
      favoritesCount: (updated as any)._count.favoritedBy,
      author: {
        username: updated.author.username,
        bio: updated.author.bio,
        image: updated.author.image,
        following: false,
      },
    }
  }
}
