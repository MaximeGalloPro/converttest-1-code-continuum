import { Injectable } from '@nestjs/common'
import * as jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET ?? 'realworld-secret-key'

@Injectable()
export class GetUserService {
  getCurrentUser(user: {
    id: number
    email: string
    username: string
    bio: string | null
    image: string | null
  }) {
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
