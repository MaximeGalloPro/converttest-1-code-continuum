import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class CreateArticleService {
  constructor(private readonly prisma: PrismaService) {}

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-')
  }

  async createArticle(
    authorId: number,
    data: {
      title: string
      description: string
      body: string
      tagList?: string[]
    },
  ) {
    const baseSlug = this.generateSlug(data.title)

    // Ensure unique slug by appending a counter if needed
    let slug = baseSlug
    let counter = 1
    while (await this.prisma.article.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`
    }

    const article = await this.prisma.article.create({
      data: {
        title: data.title,
        slug,
        description: data.description,
        body: data.body,
        authorId,
        tags:
          data.tagList && data.tagList.length > 0
            ? {
                connectOrCreate: data.tagList.map((name) => ({
                  where: { name },
                  create: { name },
                })),
              }
            : undefined,
      },
      include: {
        author: true,
        tags: true,
        _count: { select: { favoritedBy: true } },
      },
    })

    return {
      slug: article.slug,
      title: article.title,
      description: article.description,
      body: article.body,
      tagList: article.tags.map((t: any) => t.name),
      createdAt: article.createdAt.toISOString(),
      updatedAt: article.updatedAt.toISOString(),
      favorited: false,
      favoritesCount: 0,
      author: {
        username: article.author.username,
        bio: article.author.bio,
        image: article.author.image,
        following: false,
      },
    }
  }
}
