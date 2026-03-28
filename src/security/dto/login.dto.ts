import { IsEmail, IsNotEmpty, IsString, ValidateNested } from 'class-validator'
import { Type } from 'class-transformer'

export class LoginUserDto {
  @IsNotEmpty()
  @IsEmail()
  email: string

  @IsNotEmpty()
  @IsString()
  password: string
}

export class LoginDto {
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => LoginUserDto)
  user: LoginUserDto
}
