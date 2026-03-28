import { Injectable, UnprocessableEntityException } from '@nestjs/common'
import * as bcrypt from 'bcryptjs'
import * as jwt from 'jsonwebtoken'
import { PrismaService } from '../prisma/prisma.service.js'

const JWT_SECRET = process.env.JWT_SECRET ?? 'realworld-secret-key'

@Injectable()
export class RegisterService {
  constructor(private readonly prisma: PrismaService) {}

  async register(email: string, username: string, password: string) {
    const existingEmail = await this.prisma.user.findUnique({ where: { email } })
    if (existingEmail) {
      throw new UnprocessableEntityException({ errors: { email: ['has already been taken'] } })
    }

    const existingUsername = await this.prisma.user.findUnique({ where: { username } })
    if (existingUsername) {
      throw new UnprocessableEntityException({ errors: { username: ['has already been taken'] } })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await this.prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
      },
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
        bio: user.bio ?? '',
        image: user.image ?? '',
      },
    }
  }
}
