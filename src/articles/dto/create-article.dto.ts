import { IsString, IsNotEmpty, IsOptional, IsArray, ValidateNested } from 'class-validator'
import { Type } from 'class-transformer'

class CreateArticleData {
  @IsNotEmpty()
  @IsString()
  title: string

  @IsNotEmpty()
  @IsString()
  description: string

  @IsNotEmpty()
  @IsString()
  body: string

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagList?: string[]
}

export class CreateArticleDto {
  @ValidateNested()
  @Type(() => CreateArticleData)
  article: CreateArticleData
}
