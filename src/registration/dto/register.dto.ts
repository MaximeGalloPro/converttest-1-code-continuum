import { IsEmail, IsNotEmpty, IsString, ValidateNested } from 'class-validator'
import { Type } from 'class-transformer'

export class RegisterUserDto {
  @IsNotEmpty()
  @IsEmail()
  email: string

  @IsNotEmpty()
  @IsString()
  username: string

  @IsNotEmpty()
  @IsString()
  password: string
}

export class RegisterDto {
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => RegisterUserDto)
  user: RegisterUserDto
}
