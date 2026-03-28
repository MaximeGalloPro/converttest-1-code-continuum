import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class FollowProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async follow(currentUserId: number, username: string) {
    const profileUser = await this.prisma.user.findUnique({
      where: { username },
    })

    if (!profileUser) {
      throw new NotFoundException({ errors: { user: ['not found'] } })
    }

    await this.prisma.user.update({
      where: { id: currentUserId },
      data: {
        following: {
          connect: { id: profileUser.id },
        },
      },
    })

    return {
      profile: {
        username: profileUser.username,
        bio: profileUser.bio ?? null,
        image: profileUser.image ?? null,
        following: true,
      },
    }
  }
}
