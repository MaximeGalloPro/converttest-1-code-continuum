# Améliorations DRY suggérées

> Généré le 2026-03-30T11:28:51.208Z par l'agent armand
> Fichiers analysés: 76

# Rapport d'analyse DRY — Projet NestJS RealWorld

---

## 🔴 Duplications Critiques

### 1. Formatage de la réponse Article — 7 fichiers concernés

**Fichiers et lignes :**
- `createarticle.service.ts` (lignes ~47–65)
- `updatearticle.service.ts` (lignes ~35–52)
- `getonearticle.service.ts` (lignes ~35–52)
- `getarticleslist.service.ts` (lignes ~58–75, dans le `.map()`)
- `getarticlesfeed.service.ts` (lignes ~43–60, dans le `.map()`)
- `favoritearticle.service.ts` (lignes ~45–63)
- `unfavoritearticle.service.ts` (lignes ~44–62)

**Code dupliqué :**
```typescript
// Répété ~7 fois avec de légères variations
{
  slug: article.slug,
  title: article.title,
  description: article.description,
  body: article.body,
  tagList: article.tags.map((t: any) => t.name),
  createdAt: article.createdAt.toISOString(),
  updatedAt: article.updatedAt.toISOString(),
  favorited: isFavorited,
  favoritesCount: (article as any)._count.favoritedBy,
  author: {
    username: article.author.username,
    bio: article.author.bio,
    image: article.author.image,
    following: isFollowing,
  },
}
```

**✅ Refactoring proposé — `src/common/mappers/article.mapper.ts`**
```typescript
export interface ArticleWithRelations {
  slug: string
  title: string
  description: string
  body: string
  createdAt: Date
  updatedAt: Date
  tags: { name: string }[]
  author: {
    username: string
    bio: string | null
    image: string | null
    followers: { id: number }[]
  }
  favoritedBy: { id: number }[]
  _count: { favoritedBy: number }
}

export function mapArticleResponse(
  article: ArticleWithRelations,
  currentUserId?: number | null,
  forceFavorited?: boolean,
) {
  const isFollowing = currentUserId
    ? article.author.followers.some((f) => f.id === currentUserId)
    : false

  const isFavorited =
    forceFavorited !== undefined
      ? forceFavorited
      : currentUserId
        ? article.favoritedBy.some((u) => u.id === currentUserId)
        : false

  return {
    slug: article.slug,
    title: article.title,
    description: article.description,
    body: article.body,
    tagList: article.tags.map((t) => t.name),
    createdAt: article.createdAt.toISOString(),
    updatedAt: article.updatedAt.toISOString(),
    favorited: isFavorited,
    favoritesCount: article._count.favoritedBy,
    author: {
      username: article.author.username,
      bio: article.author.bio,
      image: article.author.image,
      following: isFollowing,
    },
  }
}
```

**Usage dans `getonearticle.service.ts` (exemple) :**
```typescript
// Avant (~20 lignes)
// Après
import { mapArticleResponse } from '../common/mappers/article.mapper.js'

return mapArticleResponse(article, currentUserId)
```

---

### 2. Génération du JWT & formatage de la réponse User — 4 fichiers concernés

**Fichiers et lignes :**
- `register.service.ts` (lignes ~26–36)
- `login.service.ts` (lignes ~22–34)
- `getuser.service.ts` (lignes ~10–22)
- `updateuser.service.ts` (lignes ~24–37)

**Code dupliqué :**
```typescript
// Génération du token — répété 4 fois à l'identique
const token = jwt.sign(
  { id: user.id, email: user.email, username: user.username },
  JWT_SECRET,
  { expiresIn: '7d' },
)

// Réponse user — répétée 4 fois
return {
  user: {
    email: user.email,
    username: user.username,
    token,
    bio: user.bio ?? null,
    image: user.image ?? null,
  },
}
```

**De plus, `JWT_SECRET` est redéfini dans 6 fichiers :**
- `auth.guard.ts`, `optional-auth.guard.ts`, `register.service.ts`, `login.service.ts`, `getuser.service.ts`, `updateuser.service.ts`

```typescript
// Déclaré 6 fois :
const JWT_SECRET = process.env.JWT_SECRET ?? 'realworld-secret-key'
```

**✅ Refactoring proposé — `src/common/helpers/jwt.helper.ts`**
```typescript
import * as jwt from 'jsonwebtoken'

export const JWT_SECRET = process.env.JWT_SECRET ?? 'realworld-secret-key'

export interface JwtPayload {
  id: number
  email: string
  username: string
}

export function signUserToken(user: JwtPayload): string {
  return jwt.sign(
    { id: user.id, email: user.email, username: user.username },
    JWT_SECRET,
    { expiresIn: '7d' },
  )
}

export function buildUserResponse(user: {
  email: string
  username: string
  bio: string | null
  image: string | null
  id: number
}) {
  return {
    user: {
      email: user.email,
      username: user.username,
      token: signUserToken(user),
      bio: user.bio ?? null,
      image: user.image ?? null,
    },
  }
}
```

**Usage (exemple dans `login.service.ts`) :**
```typescript
// Avant (~12 lignes)
// Après
import { buildUserResponse } from '../common/helpers/jwt.helper.js'

return buildUserResponse(user)
```

---

### 3. Include Prisma pour les articles — 5 fichiers concernés

**Fichiers et lignes :**
- `favoritearticle.service.ts` (lignes ~24–35)
- `unfavoritearticle.service.ts` (lignes ~24–35)
- `getonearticle.service.ts` (lignes ~10–22)
- `getarticleslist.service.ts` (lignes ~40–53)
- `getarticlesfeed.service.ts` (lignes ~28–41)

**Code dupliqué :**
```typescript
// Répété ~5 fois avec la même structure
include: {
  author: {
    include: {
      followers: currentUserId ? { where: { id: currentUserId } } : { take: 0 },
    },
  },
  tags: true,
  favoritedBy: currentUserId ? { where: { id: currentUserId } } : { take: 0 },
  _count: {
    select: { favoritedBy: true },
  },
}
```

**✅ Refactoring proposé — `src/common/helpers/prisma-article-include.helper.ts`**
```typescript
export function articleInclude(currentUserId?: number | null) {
  return {
    author: {
      include: {
        followers: currentUserId
          ? { where: { id: currentUserId } }
          : { take: 0 as const },
      },
    },
    tags: true,
    favoritedBy: currentUserId
      ? { where: { id: currentUserId } }
      : { take: 0 as const },
    _count: {
      select: { favoritedBy: true },
    },
  } as const
}
```

**Usage (exemple dans `getonearticle.service.ts`) :**
```typescript
import { articleInclude } from '../common/helpers/prisma-article-include.helper.js'

const article = await this.prisma.article.findUnique({
  where: { slug },
  include: articleInclude(currentUserId),
})
```

---

## 🟠 Patterns Répétitifs

### 4. Vérification et levée d'exception "Article not found" — 7 fichiers

**Fichiers :**
- `deletearticle.service.ts` (ligne ~9)
- `updatearticle.service.ts` (ligne ~9)
- `favoritearticle.service.ts` (ligne ~11)
- `unfavoritearticle.service.ts` (ligne ~11)
- `getonearticle.service.ts` (ligne ~23)
- `createcomment.service.ts` (ligne ~9)
- `deletecomment.service.ts` (ligne ~9)
- `getcommentslist.service.ts` (ligne ~11)

**Code dupliqué :**
```typescript
if (!article) {
  throw new NotFoundException({ errors: { article: ['not found'] } })
}
```

**Variante pour user :**
```typescript
// Dans followprofile.service.ts, unfollowprofile.service.ts, getprofile.service.ts
if (!profileUser) {
  throw new NotFoundException({ errors: { user: ['not found'] } })
}
```

**Variante ForbiddenException :**
```typescript
// Dans deletearticle.service.ts et updatearticle.service.ts
if (article.authorId !== currentUserId) {
  throw new ForbiddenException({ errors: { article: ['not the author'] } })
}
```

**✅ Refactoring proposé — `src/common/helpers/assertions.helper.ts`**
```typescript
import { ForbiddenException, NotFoundException } from '@nestjs/common'

export function assertFound<T>(
  entity: T | null | undefined,
  resource: string,
): asserts entity is T {
  if (!entity) {
    throw new NotFoundException({ errors: { [resource]: ['not found'] } })
  }
}

export function assertIsAuthor(
  authorId: number,
  currentUserId: number,
  resource = 'article',
): void {
  if (authorId !== currentUserId) {
    throw new ForbiddenException({ errors: { [resource]: ['not the author'] } })
  }
}
```

**Usage (exemple dans `deletearticle.service.ts`) :**
```typescript
// Avant (6 lignes)
import { assertFound, assertIsAuthor } from '../common/helpers/assertions.helper.js'

const article = await this.prisma.article.findUnique({ where: { slug } })
assertFound(article, 'article')
assertIsAuthor(article.authorId, currentUserId)

await this.prisma.article.delete({ where: { slug } })
```

---

### 5. Formatage de la réponse Profile — 3 fichiers

**Fichiers :**
- `followprofile.service.ts` (lignes ~17–22)
- `unfollowprofile.service.ts` (lignes ~17–22)
- `getprofile.service.ts` (lignes ~18–23)

**Code dupliqué :**
```typescript
return {
  profile: {
    username: profileUser.username,
    bio: profileUser.bio ?? null,
    image: profileUser.image ?? null,
    following: true | false,
  },
}
```

**✅ Refactoring proposé — `src/common/mappers/profile.mapper.ts`**
```typescript
export function mapProfileResponse(
  user: { username: string; bio: string | null; image: string | null },
  following: boolean,
) {
  return {
    profile: {
      username: user.username,
      bio: user.bio ?? null,
      image: user.image ?? null,
      following,
    },
  }
}
```

---

### 6. Formatage de la réponse Comment — 2 fichiers

**Fichiers :**
- `createcomment.service.ts` (lignes ~20–31)
- `getcommentslist.service.ts` (lignes ~22–33, dans le `.map()`)

**Code dupliqué :**
```typescript
{
  id: comment.id,
  body: comment.body,
  createdAt: comment.createdAt.toISOString(),
  updatedAt: comment.updatedAt.toISOString(),
  author: {
    username: comment.author.username,
    bio: comment.author.bio,
    image: comment.author.image,
    following: isFollowing,
  },
}
```

**✅ Refactoring proposé — `src/common/mappers/comment.mapper.ts`**
```typescript
export interface CommentWithAuthor {
  id: number
  body: string
  createdAt: Date
  updatedAt: Date
  author: {
    username: string
    bio: string | null
    image: string | null
    followers: { id: number }[]
  }
}

export function mapCommentResponse(
  comment: CommentWithAuthor,
  currentUserId?: number,
) {
  const isFollowing = currentUserId
    ? comment.author.followers.some((f) => f.id === currentUserId)
    : false

  return {
    id: comment.id,
    body: comment.body,
    createdAt: comment.createdAt.toISOString(),
    updatedAt: comment.updatedAt.toISOString(),
    author: {
      username: comment.author.username,
      bio: comment.author.bio,
      image: comment.author.image,
      following: isFollowing,
    },
  }
}
```

---

### 7. Génération de slug — 2 endroits

**Fichiers :**
- `createarticle.service.ts` (lignes ~10–16, méthode `generateSlug`)
- `article.entity.ts` (lignes ~16–22, dans le setter `title`)

**Code dupliqué :**
```typescript
title
  .toLowerCase()
  .trim()
  .replace(/[^\w\s-]/g, '')
  .replace(/[\s_]+/g, '-')
  .replace(/-+/g, '-')
```

**✅ Refactoring proposé — `src/common/helpers/slug.helper.ts`**
```typescript
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
}
```

---

### 8. Extraction du `currentUserId` depuis `req.user` — Pattern répété dans 5+ controllers

**Fichiers :**
- `getonearticle.controller.ts` : `const currentUserId = req.user?.id`
- `getarticlesfeed.controller.ts` : `const currentUser = req.user`
- `getcommentslist.controller.ts` : `const currentUserId = req.user?.id`
- `getprofile.controller.ts` : `const currentUserId: number | null = req.user?.id ?? null`

Ces variations mineures mais incohérentes méritent une normalisation via un décorateur personnalisé.

**✅ Refactoring proposé — `src/common/decorators/current-user.decorator.ts`**
```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common'

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest()
    return request.user ?? null
  },
)

export const CurrentUserId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest()
    return request.user?.id ?? null
  },
)
```

**Usage :**
```typescript
// Avant
async invoke(@Req() req: any) {
  const currentUserId = req.user?.id

// Après
async invoke(@CurrentUserId() currentUserId: number | null) {
```

---

## 📁 Structure `src/common/` recommandée

```
src/common/
├── decorators/
│   └── current-user.decorator.ts      # @CurrentUser(), @CurrentUserId()
├── helpers/
│   ├── assertions.helper.ts           # assertFound(), assertIsAuthor()
│   ├── jwt.helper.ts                  # JWT_SECRET, signUserToken(), buildUserResponse()
│   ├── prisma-article-include.helper.ts  # articleInclude()
│   └── slug.helper.ts                 # generateSlug()
└── mappers/
    ├── article.mapper.ts              # mapArticleResponse()
    ├── comment.mapper.ts              # mapCommentResponse()
    └── profile.mapper.ts             # mapProfileResponse()
```

---

## 📊 Synthèse de l'impact

| Problème | Fichiers concernés | Lignes supprimées (estimation) |
|---|---|---|
| Formatage réponse Article | 7 | ~90 lignes |
| JWT + réponse User | 4 + 6 | ~50 lignes |
| Include Prisma articles | 5 | ~55 lignes |
| `NotFoundException` / `ForbiddenException` | 9 | ~27 lignes |
| Formatage réponse Profile | 3 | ~18 lignes |
| Formatage réponse Comment | 2 | ~22 lignes |
| Génération de slug | 2 | ~8 lignes |
| `CurrentUser` decorator | 5+ | ~10 lignes |
| **Total estimé** | | **~280 lignes** |

> **Note :** Les duplications les plus critiques sont le formatage de la réponse Article (`mapArticleResponse`) et la centralisation du JWT (`jwt.helper.ts`), car elles concentrent le plus de risque de divergence silencieuse entre les endpoints.