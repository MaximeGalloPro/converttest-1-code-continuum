import { IsNotEmpty, MaxLength } from 'class-validator'

export class Tag {
  id?: number

  @IsNotEmpty()
  @MaxLength(255)
  name: string
}
