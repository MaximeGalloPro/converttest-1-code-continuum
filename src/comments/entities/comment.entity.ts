import { IsNotEmpty } from 'class-validator'

export class Comment {
  id?: number

  @IsNotEmpty()
  body: string

  authorId?: number

  articleId?: number
}
