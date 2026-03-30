import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class DeleteCommentService {
  constructor(private readonly prisma: PrismaService) {}

  async deleteComment(slug: string, commentId: number, currentUserId: number): Promise<void> {
    const article = await this.prisma.article.findUnique({ where: { slug } })

    if (!article) {
      throw new NotFoundException({ errors: { article: ['not found'] } })
    }

    if (article.authorId !== currentUserId) {
      throw new ForbiddenException({ errors: { comment: ['not authorized'] } })
    }

    const comment = await this.prisma.comment.findUnique({ where: { id: commentId } })

    if (!comment || comment.articleId !== article.id) {
      throw new NotFoundException({ errors: { comment: ['not found'] } })
    }

    await this.prisma.comment.delete({ where: { id: commentId } })
  }
}
