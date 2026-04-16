export type SocialUser = {
  id: string
  name: string
  avatar: string
  bio: string
  followers: number
  following: number
}

export type SocialComment = {
  id: string
  authorId: string
  text: string
  createdAt: string
  parentId?: string
}

export type SocialPost = {
  id: string
  authorId: string
  text: string
  photos: string[]
  tags: string[]
  createdAt: string
  likes: number
  likedByMe?: boolean
  comments: SocialComment[]
}

export const ME_USER_ID = 'me'

export const SOCIAL_USERS: SocialUser[] = [
  {
    id: ME_USER_ID,
    name: 'Вы',
    avatar: '/gallery/IMG_4032.JPG',
    bio: 'Ищу баланс между мягкостью и графикой. Веду визуальный дневник трансформаций.',
    followers: 214,
    following: 67,
  },
  {
    id: 'mira',
    name: 'Мира Л.',
    avatar: '/gallery/IMG_4020.JPG',
    bio: 'Editorial stylist. Люблю глубокую малину, текстуры и тихую роскошь.',
    followers: 912,
    following: 210,
  },
  {
    id: 'alina',
    name: 'Алина В.',
    avatar: '/gallery/IMG_4024.JPG',
    bio: 'Natural x Autumn. Снимаю образы в городе и собираю мягкие капсулы.',
    followers: 488,
    following: 155,
  },
  {
    id: 'sona',
    name: 'Сона Г.',
    avatar: '/gallery/IMG_4028.JPG',
    bio: 'Fashion mentor. Делаю стиль читаемым через линии и подачу.',
    followers: 1204,
    following: 96,
  },
]

export const DEFAULT_FOLLOWING = ['mira', 'alina']

export const INITIAL_SOCIAL_POSTS: SocialPost[] = [
  {
    id: 'post-rose-1',
    authorId: 'mira',
    text: 'Новый тест: как малиновый total-look читается в дневном свете. Сработала чистая вертикаль + мягкий блеск.',
    photos: ['/gallery/IMG_4019.JPG', '/gallery/IMG_4021.JPG', '/gallery/IMG_4022.JPG'],
    tags: ['образ', 'dramatic', 'инспирация'],
    createdAt: '2026-04-14T18:40:00.000Z',
    likes: 147,
    likedByMe: true,
    comments: [
      {
        id: 'c1',
        authorId: 'alina',
        text: 'Очень красиво держится линия плеч. Какой бренд жакета?',
        createdAt: '2026-04-14T19:00:00.000Z',
      },
      {
        id: 'c2',
        authorId: 'mira',
        text: 'Спасибо! Это винтаж, но похожий крой есть в подборке в сторис.',
        createdAt: '2026-04-14T19:09:00.000Z',
        parentId: 'c1',
      },
    ],
  },
  {
    id: 'post-soft-2',
    authorId: 'alina',
    text: 'Мой рабочий стиль на неделю: 3 фактуры, 2 акцента и одно чувство свободы. Фото до/после перестройки капсулы.',
    photos: ['/gallery/IMG_4023.JPG', '/gallery/IMG_4025.JPG'],
    tags: ['капсула', 'natural', 'доипосле'],
    createdAt: '2026-04-13T10:12:00.000Z',
    likes: 89,
    comments: [
      {
        id: 'c3',
        authorId: 'sona',
        text: 'Классный ритм цвета. Ты оставила только теплую гамму?',
        createdAt: '2026-04-13T11:41:00.000Z',
      },
    ],
  },
  {
    id: 'post-guide-3',
    authorId: 'sona',
    text: 'Мини-гайд: если хотите "дорогой журнал", всегда начинайте с формы, а не с декора. Геометрия делает 80% образа.',
    photos: ['/gallery/IMG_4029.JPG'],
    tags: ['гайд', 'подача', 'style'],
    createdAt: '2026-04-12T14:33:00.000Z',
    likes: 203,
    comments: [],
  },
]

export function getSocialUserById(userId: string): SocialUser | undefined {
  return SOCIAL_USERS.find((u) => u.id === userId)
}
