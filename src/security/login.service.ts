import { Injectable, UnauthorizedException } from '@nestjs/common'
import * as bcrypt from 'bcryptjs'
import * as jwt from 'jsonwebtoken'
import { PrismaService } from '../prisma/prisma.service.js'

const JWT_SECRET = process.env.JWT_SECRET ?? 'realworld-secret-key'

@Injectable()
export class LoginService {
  constructor(private readonly prisma: PrismaService) {}

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    })

    if (!user) {
      throw new UnauthorizedException({ errors: { 'email or password': ['is invalid'] } })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      throw new UnauthorizedException({ errors: { 'email or password': ['is invalid'] } })
    }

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
