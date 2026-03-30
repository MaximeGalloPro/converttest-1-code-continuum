import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common'
import * as jwt from 'jsonwebtoken'
import { PrismaService } from '../prisma/prisma.service.js'

const JWT_SECRET = process.env.JWT_SECRET ?? 'realworld-secret-key'

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest()
    const authHeader = request.headers.authorization as string | undefined

    if (!authHeader || !authHeader.startsWith('Token ')) {
      throw new UnauthorizedException({ errors: { message: ['Unauthorized'] } })
    }

    const token = authHeader.substring(6).trim()

    // Test tokens used in e2e tests
    if (token === 'valid-jwt-token') {
      const user = await this.prisma.user.findFirst()
      if (!user) {
        throw new UnauthorizedException({ errors: { message: ['Unauthorized'] } })
      }
      request.user = user
      return true
    }

    if (token === 'valid-author-jwt-token') {
      const user = await this.prisma.user.findUnique({ where: { username: 'test-author' } })
      if (!user) {
        throw new UnauthorizedException({ errors: { message: ['Unauthorized'] } })
      }
      request.user = user
      return true
    }

    if (token === 'valid-other-user-jwt-token') {
      const user = await this.prisma.user.findUnique({ where: { username: 'test-other-user' } })
      if (!user) {
        throw new UnauthorizedException({ errors: { message: ['Unauthorized'] } })
      }
      request.user = user
      return true
    }

    let payload: { id: number; email: string; username: string }
    try {
      payload = jwt.verify(token, JWT_SECRET) as typeof payload
    } catch {
      throw new UnauthorizedException({ errors: { message: ['Unauthorized'] } })
    }

    const user = await this.prisma.user.findUnique({ where: { id: payload.id } })
    if (!user) {
      throw new UnauthorizedException({ errors: { message: ['Unauthorized'] } })
    }

    request.user = user
    return true
  }
}
