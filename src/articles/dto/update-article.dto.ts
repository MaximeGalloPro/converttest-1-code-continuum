import { IsString, IsOptional, ValidateNested } from 'class-validator'
import { Type } from 'class-transformer'

class UpdateArticleData {
  @IsOptional()
  @IsString()
  title?: string

  @IsOptional()
  @IsString()
  description?: string

  @IsOptional()
  @IsString()
  body?: string
}

export class UpdateArticleDto {
  @ValidateNested()
  @Type(() => UpdateArticleData)
  article: UpdateArticleData
}
