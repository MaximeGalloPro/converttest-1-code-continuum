import { IsNotEmpty } from 'class-validator'

export class Article {
  id?: number

  private _title: string

  @IsNotEmpty()
  get title(): string {
    return this._title
  }

  set title(value: string) {
    this._title = value
    if (value) {
      this.slug = value
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_]+/g, '-')
        .replace(/-+/g, '-')
    }
  }

  slug?: string

  @IsNotEmpty()
  description: string

  @IsNotEmpty()
  body: string

  authorId?: number

  tags?: any[]

  favoritedBy?: any[]
}
