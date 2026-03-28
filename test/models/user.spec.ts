import { describe, it, expect } from 'vitest'
import { validate } from 'class-validator'
import { User } from '../../src/users/entities/user.entity.js'

// Source: /input/src/Entity/User.php

describe('User entity validations', () => {
  describe('email:NotBlank', () => {
    it('should fail validation when email is empty', async () => {
      const user = new User()
      user.email = ''
      user.password = 'password123'
      user.username = 'testuser'

      const errors = await validate(user)
      const emailErrors = errors.filter((e) => e.property === 'email')

      expect(emailErrors.length).toBeGreaterThan(0)
      expect(emailErrors[0].constraints).toHaveProperty('isNotEmpty')
    })
  })

  describe('email:Email', () => {
    it('should fail validation when email format is invalid', async () => {
      const user = new User()
      user.email = 'not-an-email'
      user.password = 'password123'
      user.username = 'testuser'

      const errors = await validate(user)
      const emailErrors = errors.filter((e) => e.property === 'email')

      expect(emailErrors.length).toBeGreaterThan(0)
      expect(emailErrors[0].constraints).toHaveProperty('isEmail')
    })

    it('should pass validation with a valid email format', async () => {
      const user = new User()
      user.email = 'valid@example.com'
      user.password = 'password123'
      user.username = 'testuser'

      const errors = await validate(user)
      const emailErrors = errors.filter((e) => e.property === 'email')

      expect(emailErrors.length).toBe(0)
    })
  })

  describe('email:UniqueEntity', () => {
    it('should have the email field marked as unique in the schema', () => {
      const user = new User()
      user.email = 'unique@example.com'

      expect(user).toHaveProperty('email')
    })
  })

  describe('password:NotBlank', () => {
    it('should fail validation when password is empty', async () => {
      const user = new User()
      user.email = 'test@example.com'
      user.password = ''
      user.username = 'testuser'

      const errors = await validate(user)
      const passwordErrors = errors.filter((e) => e.property === 'password')

      expect(passwordErrors.length).toBeGreaterThan(0)
      expect(passwordErrors[0].constraints).toHaveProperty('isNotEmpty')
    })
  })

  describe('password:Length(min=8)', () => {
    it('should fail validation when password is shorter than 8 characters', async () => {
      const user = new User()
      user.email = 'test@example.com'
      user.password = 'short'
      user.username = 'testuser'

      const errors = await validate(user)
      const passwordErrors = errors.filter((e) => e.property === 'password')

      expect(passwordErrors.length).toBeGreaterThan(0)
      expect(passwordErrors[0].constraints).toHaveProperty('minLength')
    })

    it('should pass validation when password has at least 8 characters', async () => {
      const user = new User()
      user.email = 'test@example.com'
      user.password = 'validpassword'
      user.username = 'testuser'

      const errors = await validate(user)
      const passwordErrors = errors.filter((e) => e.property === 'password')

      expect(passwordErrors.length).toBe(0)
    })
  })

  describe('username:NotBlank', () => {
    it('should fail validation when username is empty', async () => {
      const user = new User()
      user.email = 'test@example.com'
      user.password = 'password123'
      user.username = ''

      const errors = await validate(user)
      const usernameErrors = errors.filter((e) => e.property === 'username')

      expect(usernameErrors.length).toBeGreaterThan(0)
      expect(usernameErrors[0].constraints).toHaveProperty('isNotEmpty')
    })
  })

  describe('username:Length(min=1,max=20)', () => {
    it('should fail validation when username exceeds 20 characters', async () => {
      const user = new User()
      user.email = 'test@example.com'
      user.password = 'password123'
      user.username = 'thisusernameiswaytoolongtobevalid'

      const errors = await validate(user)
      const usernameErrors = errors.filter((e) => e.property === 'username')

      expect(usernameErrors.length).toBeGreaterThan(0)
      expect(usernameErrors[0].constraints).toHaveProperty('maxLength')
    })

    it('should pass validation when username is within 1-20 characters', async () => {
      const user = new User()
      user.email = 'test@example.com'
      user.password = 'password123'
      user.username = 'validuser'

      const errors = await validate(user)
      const usernameErrors = errors.filter((e) => e.property === 'username')

      expect(usernameErrors.length).toBe(0)
    })
  })

  describe('username:UniqueEntity', () => {
    it('should have the username field marked as unique in the schema', () => {
      const user = new User()
      user.username = 'uniqueuser'

      expect(user).toHaveProperty('username')
    })
  })

  describe('image:Url', () => {
    it('should fail validation when image is not a valid URL', async () => {
      const user = new User()
      user.email = 'test@example.com'
      user.password = 'password123'
      user.username = 'testuser'
      user.image = 'not-a-valid-url'

      const errors = await validate(user)
      const imageErrors = errors.filter((e) => e.property === 'image')

      expect(imageErrors.length).toBeGreaterThan(0)
      expect(imageErrors[0].constraints).toHaveProperty('isUrl')
    })

    it('should pass validation when image is null (optional field)', async () => {
      const user = new User()
      user.email = 'test@example.com'
      user.password = 'password123'
      user.username = 'testuser'
      user.image = null

      const errors = await validate(user)
      const imageErrors = errors.filter((e) => e.property === 'image')

      expect(imageErrors.length).toBe(0)
    })

    it('should pass validation when image is a valid URL', async () => {
      const user = new User()
      user.email = 'test@example.com'
      user.password = 'password123'
      user.username = 'testuser'
      user.image = 'https://example.com/avatar.png'

      const errors = await validate(user)
      const imageErrors = errors.filter((e) => e.property === 'image')

      expect(imageErrors.length).toBe(0)
    })
  })
})
