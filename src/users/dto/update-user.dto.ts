import {
  IsEmail,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  ValidateNested,
} from 'class-validator'
import { Type } from 'class-transformer'

export class UpdateUserDataDto {
  @IsOptional()
  @IsEmail()
  email?: string

  @IsOptional()
  @IsString()
  @MaxLength(20)
  username?: string

  @IsOptional()
  @IsString()
  password?: string

  @IsOptional()
  @IsString()
  bio?: string

  @IsOptional()
  @IsUrl()
  image?: string
}

export class UpdateUserDto {
  @ValidateNested()
  @Type(() => UpdateUserDataDto)
  user: UpdateUserDataDto
}
