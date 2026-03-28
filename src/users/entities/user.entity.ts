import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator'

export class User {
  id?: number

  @IsNotEmpty()
  @IsEmail()
  email: string

  @IsNotEmpty()
  @MinLength(8)
  password: string

  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(20)
  username: string

  bio?: string | null

  @IsOptional()
  @IsUrl()
  image?: string | null
}
