import { IsNotEmpty, IsString, ValidateNested } from 'class-validator'
import { Type } from 'class-transformer'

class CreateCommentData {
  @IsNotEmpty()
  @IsString()
  body: string
}

export class CreateCommentDto {
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => CreateCommentData)
  comment: CreateCommentData
}
