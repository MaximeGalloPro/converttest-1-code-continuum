import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class GetProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(username: string, currentUserId?: number | null) {
    const profileUser = await this.prisma.user.findUnique({
      where: { username },
      include: {
        followers: currentUserId
          ? { where: { id: currentUserId } }
          : false,
      },
    })

    if (!profileUser) {
      throw new NotFoundException({ errors: { user: ['not found'] } })
    }

    const following =
      currentUserId != null
        ? (profileUser.followers as { id: number }[]).length > 0
        : false

    return {
      profile: {
        username: profileUser.username,
        bio: profileUser.bio ?? null,
        image: profileUser.image ?? null,
        following,
      },
    }
  }
}
