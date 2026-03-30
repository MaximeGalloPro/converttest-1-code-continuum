import { Injectable } from '@nestjs/common'
import * as bcrypt from 'bcryptjs'
import * as jwt from 'jsonwebtoken'
import { PrismaService } from '../prisma/prisma.service.js'
import { UpdateUserDataDto } from './dto/update-user.dto.js'

const JWT_SECRET = process.env.JWT_SECRET ?? 'realworld-secret-key'

@Injectable()
export class UpdateUserService {
  constructor(private readonly prisma: PrismaService) {}

  async updateUser(
    userId: number,
    data: UpdateUserDataDto,
  ) {
    const updateData: Record<string, any> = {}

    if (data.email !== undefined) updateData.email = data.email
    if (data.username !== undefined) updateData.username = data.username
    if (data.bio !== undefined) updateData.bio = data.bio
    if (data.image !== undefined) updateData.image = data.image
    if (data.password !== undefined) {
      updateData.password = await bcrypt.hash(data.password, 10)
    }

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
    })

    const token = jwt.sign(
      { id: user.id, email: user.email, username: user.username },
      JWT_SECRET,
      { expiresIn: '7d' },
    )

    return {
      user: {
        email: user.email,
        username: user.username,
        token,
        bio: user.bio ?? null,
        image: user.image ?? null,
      },
    }
  }
}
