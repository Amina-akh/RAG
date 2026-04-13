import type {
  BodyType,
  ContrastLevel,
  CoreMotivation,
  EyeTone,
  FaceShape,
  FeatureSharpness,
  HairColor,
  MaterialMetaphor,
  PresentationPresence,
  QuizAnswers,
  RhythmStyle,
  StressMode,
  Undertone,
} from '@/lib/types'

export type StepKey = keyof QuizAnswers

export type Option<T extends string> = {
  value: T
  title: string
  hint: string
}

export const QUIZ_STEPS: {
  key: StepKey
  title: string
  subtitle: string
  options: Option<string>[]
}[] = [
  {
    key: 'presence',
    title: 'Присутствие в образе',
    subtitle: 'Когда вы «в себе» визуально, что ближе?',
    options: [
      { value: 'signal', title: 'Сигнал', hint: 'Вас считывают издалека: чёткий образ-заявление' },
      { value: 'mystery', title: 'Тайна', hint: 'Слоёность, недосказанность, глубина' },
      { value: 'warmth', title: 'Тепло', hint: 'Мягкая доступность, «можно подойти»' },
      { value: 'edge', title: 'Кромка', hint: 'Характер, напряжение, современная дерзость' },
    ] as Option<PresentationPresence>[],
  },
  {
    key: 'motivation',
    title: 'Движущая сила',
    subtitle: 'Что чаще подпитывает ваш стиль изнутри?',
    options: [
      { value: 'recognition', title: 'Узнаваемость', hint: 'Быть видимым и отчётливым' },
      { value: 'understanding', title: 'Понимание', hint: 'Ясность себе и миру' },
      { value: 'freedom', title: 'Свобода', hint: 'Пространство для смены и поиска' },
      { value: 'belonging', title: 'Связь', hint: 'Принадлежность, общий код с людьми' },
    ] as Option<CoreMotivation>[],
  },
  {
    key: 'stress',
    title: 'Под нагрузкой',
    subtitle: 'В стрессе вы чаще усиливаете…',
    options: [
      { value: 'structure', title: 'Структуру', hint: 'Правила, порядок, контроль формы' },
      { value: 'reach', title: 'Контакт', hint: 'Ищу опору в людях и диалоге' },
      { value: 'retreat', title: 'Тишину', hint: 'Ухожу внутрь, снижаю шум' },
      { value: 'improvise', title: 'Импровизацию', hint: 'Решаю на ходу, гибко' },
    ] as Option<StressMode>[],
  },
  {
    key: 'material',
    title: 'Вещь как метафора',
    subtitle: 'Одежда для вас ближе к образу…',
    options: [
      { value: 'armor', title: 'Доспех', hint: 'Защита, сила, чёткий периметр' },
      { value: 'skin', title: 'Кожа', hint: 'Почти не отделима от тела и настроения' },
      { value: 'costume', title: 'Костюм', hint: 'Роль, сцена, возможность быть «другим»' },
      { value: 'uniform', title: 'Униформа', hint: 'Надёжный код, мало сюрпризов' },
    ] as Option<MaterialMetaphor>[],
  },
  {
    key: 'rhythm',
    title: 'Темп',
    subtitle: 'Как ощущается ваш идеальный ритм жизни и гардероба?',
    options: [
      { value: 'ritual', title: 'Ритуал', hint: 'Медленно, осознанно, повторяемые якоря' },
      { value: 'pulse', title: 'Пульс', hint: 'Город, скорость, динамика' },
      { value: 'drift', title: 'Дрейф', hint: 'Плавность, текучесть, без жёсткого расписания' },
      { value: 'experiment', title: 'Лаборатория', hint: 'Проба, смешение, новые правила' },
    ] as Option<RhythmStyle>[],
  },
  {
    key: 'undertone',
    title: 'Подтон кожи',
    subtitle: 'В естественном дневном свете серебро или золото ближе к лицу?',
    options: [
      { value: 'cool', title: 'Холодный', hint: 'Розовый / оливковый, серебро гармоничнее' },
      { value: 'warm', title: 'Тёплый', hint: 'Персик / золотистый, золото ближе' },
      { value: 'neutral', title: 'Нейтральный', hint: 'Смешанный оттенок, сложно определить' },
    ] as Option<Undertone>[],
  },
  {
    key: 'eyeTone',
    title: 'Цвет глаз',
    subtitle: 'Оцените общий тон радужки (без линз).',
    options: [
      { value: 'cool', title: 'Холодные', hint: 'Серо-голубой, холодный зелёный, графит' },
      { value: 'warm', title: 'Тёплые', hint: 'Медовый, тёплый орех, янтарь' },
      { value: 'neutral', title: 'Нейтральные', hint: 'Оливковый, равновесие тёплого/холодного' },
    ] as Option<EyeTone>[],
  },
  {
    key: 'hair',
    title: 'Натуральный цвет волос',
    subtitle: 'До окрашивания или ближе к детским фото.',
    options: [
      { value: 'black_dark_brown', title: 'Чёрный / тёмно-каштан', hint: 'Глубокий пигмент' },
      { value: 'medium_brown', title: 'Средний каштан', hint: 'Натуральный средний уровень' },
      { value: 'light_blonde', title: 'Светлый / блонд', hint: 'Свет отражающий' },
      { value: 'red_auburn', title: 'Рыжий / медь', hint: 'Тёплый акцент' },
      { value: 'grey_silver', title: 'Седой / серебро', hint: 'Холодный или нейтральный седой' },
    ] as Option<HairColor>[],
  },
  {
    key: 'contrast',
    title: 'Контраст внешности',
    subtitle: 'Насколько отличаются волосы, кожа и глаза?',
    options: [
      { value: 'high', title: 'Высокий', hint: 'Чёткая граница тонов' },
      { value: 'medium', title: 'Средний', hint: 'Умеренные переходы' },
      { value: 'low', title: 'Низкий', hint: 'Мягкое сходство оттенков' },
    ] as Option<ContrastLevel>[],
  },
  {
    key: 'faceShape',
    title: 'Форма лица',
    subtitle: 'Оцените общий контур без макияжа.',
    options: [
      { value: 'oval', title: 'Овал', hint: 'Сбалансированная длина и ширина' },
      { value: 'round', title: 'Круг', hint: 'Мягкие линии, ширина у скулы' },
      { value: 'square', title: 'Квадрат', hint: 'Чёткая линия челюсти' },
      { value: 'heart', title: 'Сердце', hint: 'Шире лоб, сужение к подбородку' },
      { value: 'long', title: 'Прямоугольник', hint: 'Удлинённый силуэт' },
    ] as Option<FaceShape>[],
  },
  {
    key: 'features',
    title: 'Черты лица',
    subtitle: 'Субъективно: что ближе?',
    options: [
      { value: 'sharp', title: 'Острые', hint: 'Углы, графика, выразительные тени' },
      { value: 'soft', title: 'Мягкие', hint: 'Плавные линии, округлости' },
      { value: 'balanced', title: 'Сбалансированные', hint: 'Без явного доминирования' },
    ] as Option<FeatureSharpness>[],
  },
  {
    key: 'body',
    title: 'Рост и фигура',
    subtitle: 'Выберите ближайший тип для пропорций.',
    options: [
      { value: 'petite', title: 'Петит', hint: 'Компактный рост и кость' },
      { value: 'average', title: 'Средний', hint: 'Универсальные пропорции' },
      { value: 'tall_slender', title: 'Высокий, узкий', hint: 'Длина линий, лёгкость' },
      { value: 'tall_broad', title: 'Высокий, широкий', hint: 'Крупная кость, плечи' },
      { value: 'soft_rounded', title: 'Мягкие формы', hint: 'Плавные объёмы' },
    ] as Option<BodyType>[],
  },
]

export const QUIZ_STEP_COUNT = QUIZ_STEPS.length
