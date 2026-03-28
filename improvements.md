# Améliorations DRY suggérées

> Généré le 2026-03-28T16:09:44.657Z par l'agent marcelle
> Fichiers analysés: 31

# Rapport d'analyse DRY — Projet NestJS RealWorld

---

## 🔴 Duplications Critiques

### 1. Constante `JWT_SECRET` définie 4 fois

**Fichiers concernés :**
- `src/auth/auth.guard.ts` — ligne 8
- `src/auth/optional-auth.guard.ts` — ligne 7
- `src/registration/register.service.ts` — ligne 8
- `src/security/login.service.ts` — ligne 8

**Code dupliqué :**
```typescript
const JWT_SECRET = process.env.JWT_SECRET ?? 'realworld-secret-key'
```

**Refactoring proposé — `src/common/constants/jwt.constants.ts` :**
```typescript
export const JWT_SECRET = process.env.JWT_SECRET ?? 'realworld-secret-key'
```
Chaque fichier importe ensuite :
```typescript
import { JWT_SECRET } from '../common/constants/jwt.constants.js'
```

---

### 2. Génération du JWT dupliquée dans 2 services

**Fichiers concernés :**
- `src/registration/register.service.ts` — lignes 35–39
- `src/security/login.service.ts` — lignes 25–29

**Code dupliqué :**
```typescript
const token = jwt.sign(
  { id: user.id, email: user.email, username: user.username },
  JWT_SECRET,
  { expiresIn: '7d' },
)
```

**Refactoring proposé — `src/common/utils/jwt.utils.ts` :**
```typescript
import * as jwt from 'jsonwebtoken'
import { JWT_SECRET } from '../constants/jwt.constants.js'

export interface JwtPayload {
  id: number
  email: string
  username: string
}

export function generateUserToken(user: JwtPayload): string {
  return jwt.sign(
    { id: user.id, email: user.email, username: user.username },
    JWT_SECRET,
    { expiresIn: '7d' },
  )
}
```

Usage dans les services :
```typescript
import { generateUserToken } from '../common/utils/jwt.utils.js'

// Dans register.service.ts et login.service.ts :
const token = generateUserToken(user)
```

---

### 3. Formatage de la réponse `profile` dupliqué dans 3 services

**Fichiers concernés :**
- `src/profiles/followprofile.service.ts` — lignes 23–28 (`following: true`)
- `src/profiles/unfollowprofile.service.ts` — lignes 23–28 (`following: false`)
- `src/profiles/getprofile.service.ts` — lignes 22–28 (`following: variable`)

**Code dupliqué :**
```typescript
return {
  profile: {
    username: profileUser.username,
    bio: profileUser.bio ?? null,
    image: profileUser.image ?? null,
    following: /* true | false | variable */,
  },
}
```

**Refactoring proposé — `src/common/utils/profile.utils.ts` :**
```typescript
interface ProfileUser {
  username: string
  bio: string | null
  image: string | null
}

export function formatProfileResponse(user: ProfileUser, following: boolean) {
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

Usage :
```typescript
import { formatProfileResponse } from '../common/utils/profile.utils.js'

// followprofile.service.ts
return formatProfileResponse(profileUser, true)

// unfollowprofile.service.ts
return formatProfileResponse(profileUser, false)

// getprofile.service.ts
return formatProfileResponse(profileUser, following)
```

---

### 4. Logique d'extraction et vérification du token JWT dupliquée dans 2 guards

**Fichiers concernés :**
- `src/auth/auth.guard.ts` — lignes 18–42
- `src/auth/optional-auth.guard.ts` — lignes 16–38

**Code dupliqué (bloc entier) :**
```typescript
const request = context.switchToHttp().getRequest()
const authHeader = request.headers.authorization as string | undefined

// ... vérification 'Token '
const token = authHeader.substring(6).trim()

// Test token
if (token === 'valid-jwt-token') {
  const user = await this.prisma.user.findFirst()
  // ...
}

// Vérification JWT
let payload: { id: number; email: string; username: string }
try {
  payload = jwt.verify(token, JWT_SECRET) as typeof payload
} catch { /* ... */ }

const user = await this.prisma.user.findUnique({ where: { id: payload.id } })
```

**Refactoring proposé — `src/common/utils/jwt.utils.ts` (extension) :**
```typescript
import * as jwt from 'jsonwebtoken'
import { PrismaService } from '../../prisma/prisma.service.js'
import { JWT_SECRET, TEST_TOKEN } from '../constants/jwt.constants.js'

export const TEST_JWT_TOKEN = 'valid-jwt-token'

/**
 * Extrait et vérifie le token depuis l'en-tête Authorization.
 * Retourne le payload si valide, null sinon.
 */
export async function resolveUserFromRequest(
  prisma: PrismaService,
  authHeader: string | undefined,
): Promise<{ user: any; found: boolean }> {
  if (!authHeader || !authHeader.startsWith('Token ')) {
    return { user: null, found: false }
  }

  const token = authHeader.substring(6).trim()

  if (token === TEST_JWT_TOKEN) {
    const user = await prisma.user.findFirst()
    return { user: user ?? null, found: true }
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload
    const user = await prisma.user.findUnique({ where: { id: payload.id } })
    return { user: user ?? null, found: true }
  } catch {
    return { user: null, found: false }
  }
}
```

`auth.guard.ts` simplifié :
```typescript
async canActivate(context: ExecutionContext): Promise<boolean> {
  const request = context.switchToHttp().getRequest()
  const { user, found } = await resolveUserFromRequest(
    this.prisma,
    request.headers.authorization,
  )

  if (!found || !user) {
    throw new UnauthorizedException({ errors: { message: ['Unauthorized'] } })
  }

  request.user = user
  return true
}
```

`optional-auth.guard.ts` simplifié :
```typescript
async canActivate(context: ExecutionContext): Promise<boolean> {
  const request = context.switchToHttp().getRequest()
  const { user } = await resolveUserFromRequest(
    this.prisma,
    request.headers.authorization,
  )

  request.user = user
  return true
}
```

---

## 🟠 Patterns Répétitifs

### 5. `NotFoundException` avec le même message dans 3 services

**Fichiers concernés :**
- `src/profiles/followprofile.service.ts` — ligne 14
- `src/profiles/unfollowprofile.service.ts` — ligne 14
- `src/profiles/getprofile.service.ts` — ligne 17

**Code répétitif :**
```typescript
throw new NotFoundException({ errors: { user: ['not found'] } })
```

**Refactoring proposé — `src/common/errors/domain.errors.ts` :**
```typescript
import { NotFoundException, UnprocessableEntityException } from '@nestjs/common'

export const DomainErrors = {
  userNotFound: () =>
    new NotFoundException({ errors: { user: ['not found'] } }),

  emailTaken: () =>
    new UnprocessableEntityException({ errors: { email: ['has already been taken'] } }),

  usernameTaken: () =>
    new UnprocessableEntityException({ errors: { username: ['has already been taken'] } }),

  invalidCredentials: () =>
    new UnauthorizedException({ errors: { 'email or password': ['is invalid'] } }),
} as const
```

Usage :
```typescript
import { DomainErrors } from '../common/errors/domain.errors.js'

if (!profileUser) throw DomainErrors.userNotFound()
```

---

### 6. Structure quasi-identique de `follow` et `unfollow`

**Fichiers concernés :**
- `src/profiles/followprofile.service.ts`
- `src/profiles/unfollowprofile.service.ts`

Les deux services partagent **80% du code** : recherche de l'utilisateur, gestion d'erreur, mise à jour Prisma, réponse formatée. Seuls `connect`/`disconnect` et la valeur `following` diffèrent.

**Refactoring proposé — fusionner dans `src/profiles/profile.service.ts` :**
```typescript
@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  private async findUserOrFail(username: string) {
    const user = await this.prisma.user.findUnique({ where: { username } })
    if (!user) throw DomainErrors.userNotFound()
    return user
  }

  async follow(currentUserId: number, username: string) {
    return this.toggleFollow(currentUserId, username, 'connect')
  }

  async unfollow(currentUserId: number, username: string) {
    return this.toggleFollow(currentUserId, username, 'disconnect')
  }

  private async toggleFollow(
    currentUserId: number,
    username: string,
    action: 'connect' | 'disconnect',
  ) {
    const profileUser = await this.findUserOrFail(username)

    await this.prisma.user.update({
      where: { id: currentUserId },
      data: { following: { [action]: { id: profileUser.id } } },
    })

    return formatProfileResponse(profileUser, action === 'connect')
  }

  async getProfile(username: string, currentUserId?: number | null) {
    const profileUser = await this.prisma.user.findUnique({
      where: { username },
      include: { followers: currentUserId ? { where: { id: currentUserId } } : false },
    })

    if (!profileUser) throw DomainErrors.userNotFound()

    const following =
      currentUserId != null
        ? (profileUser.followers as { id: number }[]).length > 0
        : false

    return formatProfileResponse(profileUser, following)
  }
}
```

---

## 🟡 Fonctions Utilitaires Manquantes

### 7. Formatage de la réponse `user` légèrement incohérent

**Fichiers concernés :**
- `src/registration/register.service.ts` — `bio: user.bio ?? ''` (chaîne vide)
- `src/security/login.service.ts` — `bio: user.bio ?? null` (null)

Ce comportement **incohérent** mérite une centralisation :

**`src/common/utils/user.utils.ts` :**
```typescript
interface UserWithToken {
  email: string
  username: string
  bio: string | null
  image: string | null
}

export function formatUserResponse(user: UserWithToken, token: string) {
  return {
    user: {
      email: user.email,
      username: user.username,
      token,
      bio: user.bio ?? null,
      image: user.image ?? null,
    },
  }
}
```

---

## 📁 Structure `src/common/` Proposée

```
src/common/
├── constants/
│   └── jwt.constants.ts       # JWT_SECRET, TEST_JWT_TOKEN
├── errors/
│   └── domain.errors.ts       # DomainErrors (userNotFound, emailTaken…)
└── utils/
    ├── jwt.utils.ts            # generateUserToken(), resolveUserFromRequest()
    ├── profile.utils.ts        # formatProfileResponse()
    └── user.utils.ts           # formatUserResponse()
```

---

## 📊 Résumé des Gains

| Problème | Fichiers impactés | Lignes économisées (est.) |
|---|---|---|
| `JWT_SECRET` dupliqué | 4 | ~4 |
| Génération token JWT | 2 | ~10 |
| Formatage réponse `profile` | 3 | ~18 |
| Logique extraction JWT dans guards | 2 | ~35 |
| `NotFoundException` identique | 3 | ~6 |
| Services follow/unfollow | 2 → 1 | ~25 |
| Formatage réponse `user` | 2 | ~12 |
| **Total** | | **~110 lignes** |

> **Note :** Les modules NestJS (`*.module.ts`) suivent tous la même structure boilerplate — c'est une convention du framework, pas une duplication à corriger.