import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common'
import { Response } from 'express'

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const status = exception.getStatus()
    const exceptionResponse = exception.getResponse() as any

    // Handle validation errors (422)
    if (status === HttpStatus.UNPROCESSABLE_ENTITY) {
      // If the response already has an 'errors' key, pass it through
      if (exceptionResponse && exceptionResponse.errors) {
        return response.status(status).json({ errors: exceptionResponse.errors })
      }

      // Fallback: try to parse message array
      const errors: Record<string, string[]> = {}
      const messages = Array.isArray(exceptionResponse.message)
        ? exceptionResponse.message
        : exceptionResponse.message
        ? [exceptionResponse.message]
        : []

      for (const msg of messages) {
        if (typeof msg === 'string') {
          const parts = msg.split(' ')
          const field = parts[0]
          if (!errors[field]) errors[field] = []
          errors[field].push(parts.slice(1).join(' '))
        }
      }

      return response.status(status).json({ errors })
    }

    // Handle unauthorized (401)
    if (status === HttpStatus.UNAUTHORIZED) {
      const body = exceptionResponse?.errors
        ? exceptionResponse
        : { errors: { message: [exceptionResponse?.message || 'Unauthorized'] } }
      return response.status(status).json(body)
    }

    // Default
    return response.status(status).json(exceptionResponse)
  }
}
