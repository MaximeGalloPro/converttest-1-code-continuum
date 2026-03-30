import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const hashedPassword = await bcrypt.hash('jakejake', 10)

  await prisma.user.upsert({
    where: { email: 'jake@example.com' },
    update: {},
    create: {
      email: 'jake@example.com',
      username: 'jake',
      password: hashedPassword,
      bio: 'I work at statefarm',
      image: 'https://i.stack.imgur.com/xHWG8.jpg',
    },
  })

  // Users needed by registration tests (duplicate checks)
  const hashedPassword2 = await bcrypt.hash('password123', 10)

  await prisma.user.upsert({
    where: { email: 'existing@example.com' },
    update: {},
    create: {
      email: 'existing@example.com',
      username: 'existinguser',
      password: hashedPassword2,
    },
  })

  // Users needed by article author/permission tests
  const authorUser = await prisma.user.upsert({
    where: { email: 'test-author@example.com' },
    update: {},
    create: {
      email: 'test-author@example.com',
      username: 'test-author',
      password: hashedPassword2,
      bio: 'I am the test author',
      image: 'https://i.stack.imgur.com/xHWG8.jpg',
    },
  })

  await prisma.user.upsert({
    where: { email: 'test-other-user@example.com' },
    update: {},
    create: {
      email: 'test-other-user@example.com',
      username: 'test-other-user',
      password: hashedPassword2,
    },
  })

  // Articles needed by delete-article tests
  await prisma.article.upsert({
    where: { slug: 'article-to-delete' },
    update: {},
    create: {
      title: 'Article To Delete',
      slug: 'article-to-delete',
      description: 'An article that will be deleted',
      body: 'Body of the article to delete',
      authorId: authorUser.id,
    },
  })

  await prisma.article.upsert({
    where: { slug: 'article-owned-by-someone-else' },
    update: {},
    create: {
      title: 'Article Owned By Someone Else',
      slug: 'article-owned-by-someone-else',
      description: 'An article owned by the author, not the other user',
      body: 'Body of the article owned by someone else',
      authorId: authorUser.id,
    },
  })

  // Article needed by update-article tests
  await prisma.article.upsert({
    where: { slug: 'article-to-update' },
    update: {},
    create: {
      title: 'Article To Update',
      slug: 'article-to-update',
      description: 'An article that will be updated',
      body: 'Body of the article to update',
      authorId: authorUser.id,
    },
  })

  // Article needed by get-one-article tests
  const dragonArticle = await prisma.article.upsert({
    where: { slug: 'how-to-train-your-dragon' },
    update: {},
    create: {
      title: 'How to train your dragon',
      slug: 'how-to-train-your-dragon',
      description: 'Ever wonder how?',
      body: 'It takes a Jacobian',
      authorId: authorUser.id,
      tags: {
        connectOrCreate: [
          { where: { name: 'dragons' }, create: { name: 'dragons' } },
          { where: { name: 'training' }, create: { name: 'training' } },
        ],
      },
    },
  })

  // Article needed by delete-comment tests (403 case: other user tries to delete a comment on this article)
  await prisma.article.upsert({
    where: { slug: 'some-article' },
    update: {},
    create: {
      title: 'Some Article',
      slug: 'some-article',
      description: 'Some article for comment tests',
      body: 'Body of some article',
      authorId: authorUser.id,
    },
  })

  // Comment needed by delete-comment happy-path test (comment id=1 on how-to-train-your-dragon, authored by test-author)
  const existingComment = await prisma.comment.findFirst({
    where: { articleId: dragonArticle.id, authorId: authorUser.id },
  })
  if (!existingComment) {
    await prisma.comment.create({
      data: {
        body: 'It takes a Jacobian',
        authorId: authorUser.id,
        articleId: dragonArticle.id,
      },
    })
  }

  console.log('Seed completed')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
