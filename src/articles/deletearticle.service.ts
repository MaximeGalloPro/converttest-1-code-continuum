import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class DeleteArticleService {
  constructor(private readonly prisma: PrismaService) {}

  async deleteArticle(slug: string, currentUserId: number): Promise<void> {
    const article = await this.prisma.article.findUnique({ where: { slug } })

    if (!article) {
      throw new NotFoundException({ errors: { article: ['not found'] } })
    }

    if (article.authorId !== currentUserId) {
      throw new ForbiddenException({ errors: { article: ['not the author'] } })
    }

    await this.prisma.article.delete({ where: { slug } })
  }
}
