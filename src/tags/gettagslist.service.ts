import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class GetTagsListService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<string[]> {
    const tags = await this.prisma.tag.findMany({
      select: { name: true },
    })
    return tags.map((tag) => tag.name)
  }
}
