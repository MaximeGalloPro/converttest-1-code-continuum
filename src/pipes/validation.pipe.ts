import {
  ArgumentMetadata,
  HttpStatus,
  Injectable,
  PipeTransform,
  UnprocessableEntityException,
} from '@nestjs/common'
import { plainToInstance } from 'class-transformer'
import { validate } from 'class-validator'

@Injectable()
export class CustomValidationPipe implements PipeTransform<any> {
  async transform(value: any, { metatype }: ArgumentMetadata) {
    if (!metatype || !this.toValidate(metatype)) {
      return value
    }

    const object = plainToInstance(metatype, value)
    const errors = await validate(object, {
      whitelist: true,
      forbidNonWhitelisted: false,
    })

    if (errors.length > 0) {
      const formattedErrors: Record<string, string[]> = {}

      for (const error of errors) {
        // Handle nested validation (e.g., user.email)
        if (error.children && error.children.length > 0) {
          for (const child of error.children) {
            const field = child.property
            if (!formattedErrors[field]) formattedErrors[field] = []
            if (child.constraints) {
              formattedErrors[field].push(...Object.values(child.constraints))
            }
            // Handle deeply nested
            if (child.children && child.children.length > 0) {
              for (const grandchild of child.children) {
                const gField = grandchild.property
                if (!formattedErrors[gField]) formattedErrors[gField] = []
                if (grandchild.constraints) {
                  formattedErrors[gField].push(...Object.values(grandchild.constraints))
                }
              }
            }
          }
        } else {
          const field = error.property
          if (!formattedErrors[field]) formattedErrors[field] = []
          if (error.constraints) {
            formattedErrors[field].push(...Object.values(error.constraints))
          }
        }
      }

      throw new UnprocessableEntityException({ errors: formattedErrors })
    }

    return object
  }

  private toValidate(metatype: any): boolean {
    const types: any[] = [String, Boolean, Number, Array, Object]
    return !types.includes(metatype)
  }
}
