# SITC — спецификация API MVP

Контракт бэкенда для публичного сайта и личного кабинета. Источники требований — [бизнес-ТЗ](BUSINESS_REQUIREMENTS.md), [прототип](https://www.figma.com/proto/tmnvz71NRtXCkSyb5rBWFb/SITC?page-id=94-129&node-id=95-129&starting-point-node-id=131%3A14717) и согласованные уточнения. Админка ведёт контент и рассматривает заявки. Её собственный HTTP API относится к отдельному приложению.

## Общие соглашения

Все маршруты начинаются с `/api/v1`. Тела запросов и ответов — JSON, кроме загрузки фото. Имена полей — camelCase. Идентификаторы и курсоры — непрозрачные строки. `T?` означает необязательное входное поле, `T | null` — допустимое значение `null`. В ответах поля присутствуют, если для них явно не указано иное. Пустая коллекция представляется как `[]`. У `204` отсутствует тело.

- `DateTime` — ISO 8601 с часовым поясом, например `2027-02-20T08:00:00Z`. День и месяц календаря, год архива и отображаемое время определяются в `Europe/Samara`.
- `Url` — абсолютная HTTPS-ссылка. Для внутренних переходов используется `path`, начинающийся с одного `/`. Сервер разрешает `returnTo` только для известных маршрутов сайта.
- У списков с пагинацией параметры `cursor?: string` и `limit?: integer` в диапазоне 1–100, по умолчанию 20. Ответ `{ items: T[], nextCursor: string | null }`. При изменении фильтров клиент начинает с первой страницы. Сортировка стабильна по дате и идентификатору.
- Личные методы требуют сессии из cookie `HttpOnly; Secure; SameSite=Lax`. Изменяющие запросы с cookie проверяются на CSRF. Личные ответы и ответы с токенами выдаются с `Cache-Control: no-store`. Владелец определяется по сессии.
- У всех маршрутов применимы `400 BAD_REQUEST` для некорректного JSON или формата запроса, `422 VALIDATION_ERROR` для полей, `429 RATE_LIMITED` с `Retry-After` при ограничении частоты и `500 INTERNAL_ERROR` при непредвиденном сбое. У личных методов дополнительно возможен `401 AUTH_REQUIRED`. Отсутствующий, неопубликованный или чужой ресурс возвращает `404 NOT_FOUND`.
- Формат ошибки — `{ code: string, message: string, fields?: Record<string, string[]> }`. Ключ поля соответствует его пути в запросе, например `target.eventId`. Фронтенд выбирает сценарий по `code`.
- `Idempotency-Key` поддерживается у подачи и отзыва заявок. Повтор с тем же ключом и запросом возвращает исходный результат. Повтор с изменённым запросом даёт `409 IDEMPOTENCY_CONFLICT`. Ключ привязан к пользователю и операции. Новой подаче после отзыва соответствует новый ключ.
- Ограничения, политика открытия приёма после освобождения места и способ повторной аутентификации для удаления приняты как проектные решения. Собственные схемы данных админки могут отличаться от публичных DTO.

## 1. Публичный контент

Публичные ручки доступны гостям и участникам. Возвращают опубликованные данные из админки.

| Метод и путь | Параметры запроса | Успех и поля ответа | Дополнительные правила и ошибки |
|---|---|---|---|
| `GET /home` | — | `200 { heroEvent: EventCard \| null, upcomingEvents: EventCard[], openVolunteerTasks: VolunteerTaskCard[], projects: Project[] }` | Админка выбирает главный анонс, включая событие с датой «уточняется». Неопубликованный анонс даёт `null`. Пустые подборки возвращаются массивами. |
| `GET /events` | `period?: upcoming\|past` (по умолчанию `upcoming`), `type?: string`, `format?: online\|offline`, `organizer?: sitc\|partner`, `year?: integer`, пагинация | `200 { items: EventCard[], nextCursor: string \| null, availableYears: integer[] }` | `year` допустим для архива. Отсутствие года означает «Все годы». `availableYears` учитывает фильтры без выбранного года, сортируется по убыванию и пуст для `upcoming`. В архиве новые даты идут первыми. В предстоящих датированные события идут по возрастанию, затем события с уточняемой датой. Для SITConf используется `organizer=sitc`. |
| `GET /events/calendar` | `month: YYYY-MM`, необязательные `type`, `format`, `organizer` как у списка | `200 { month: string, timezone: string, items: EventCard[] }` | Возвращает датированные события, пересекающие границы месяца, включая многодневные. Событие без конца считается точечным по времени начала. Пустой месяц даёт `items: []`. |
| `GET /events/{slug}` | `slug: string` в пути | `200 EventDetail` | Для партнёрских событий применяется внешний переход из карточки. |
| `GET /volunteer/tasks` | `eventId?: string`, `projectId?: string`, `skillId?: string`, `deadlineFrom?: YYYY-MM-DD`, `deadlineTo?: YYYY-MM-DD`, пагинация | `200 { items: VolunteerTaskCard[], nextCursor: string \| null }` | Один фильтр цели — событие или проект. Границы срока включительны по местной дате. Выдача содержит открытые задачи, по ближайшему сроку отклика. |
| `GET /volunteer/tasks/{id}` | `id: string` в пути | `200 VolunteerTaskDetail` | Опубликованная закрытая задача доступна по ссылке. |
| `GET /speaker/application-targets` | — | `200 { events: SpeakerTargetEvent[] }` | События SITC с открытым приёмом докладов. Банк докладов открыт постоянно и всегда доступен в форме независимо от списка. |
| `GET /catalogs` | `include?: string` — значения через запятую | `200 { eventTypes?: Option[], eventFormats?: Option[], organizers?: Option[], skills?: Option[], professions?: Option[], volunteerTargets?: VolunteerTarget[] }` | При отсутствии `include` возвращаются все справочники. `VolunteerTarget = { type: event\|project, id: string, label: string }`. Значения фильтров передаются как `id`. |
| `GET /about` | — | `200 AboutPage` | Данные страницы «О SITC». |
| `GET /legal/{key}` | `key: privacy\|code-of-conduct` в пути | `200 { key: string, title: string, intro: string \| null, sections: TextSection[], version: string, publishedAt: DateTime }` | Возвращает текущую опубликованную редакцию. |

### Общие объекты публичного API

| Модель | Поля |
|---|---|
| `Option` | `id: string`, `label: string`. |
| `Link` | `label: string`, `destination: Destination`. |
| `Destination` | Внутренний переход `{ type: "internal", path: string }` или внешний `{ type: "external", url: Url }`. |
| `Image` | `url: Url`, `alt: string`. |
| `Person` | `id: string`, `name: string`, `role: string \| null`, `company: string \| null`, `photo: Image \| null`, `bio: string \| null`, `links: Link[]`. Публичная карточка спикера или организатора из админки. |
| `Partner` | `id: string`, `name: string`, `logo: Image \| null`, `level: string \| null`, `url: Url \| null`. |
| `Project` | `id: string`, `title: string`, `summary: string`, `logo: Image \| null`, `destination: Destination`. |
| `Contact` | `name: string \| null`, `role: string \| null`, `email: string \| null`, `telegram: string \| null`. |
| `TextSection` | `id: string` для якоря, `title: string`, `body: string` в Markdown, `links: Link[]`. |
| `AboutPage` | `title: string`, `intro: string`, `mission: TextSection`, `history: { period: string, title: string, description: string }[]`, `team: Person[]`, `participation: { title: string, description: string, action: Link }[]`, `partners: Partner[]`, `contacts: Contact[]`, `links: Link[]`. |

### События и Timepad

**`EventCard`**

| Поле | Тип | Значение |
|---|---|---|
| `id`, `slug`, `title`, `summary` | string | Идентификатор, человекочитаемый ключ, название, краткое описание. |
| `type` | `Option` | Тип события из справочника, например `meetup` или `conference`. |
| `format`, `organizer` | `online\|offline`, `sitc\|partner` | Формат и принадлежность. |
| `organizerName`, `city` | string или null | Название организатора и город. |
| `startsAt`, `endsAt` | DateTime или null | Начало и конец. При известном конце он позже начала. |
| `timezone` | string | Часовой пояс события в формате IANA. |
| `dateStatus` | `scheduled\|tbd` | При `scheduled` начало обязательно. При `tbd` обе даты равны `null`. |
| `period` | `upcoming\|ongoing\|past\|tbd` | Состояние по датам. При неизвестном конце используется начало как граница перехода в архив. В фильтр `upcoming` входят текущие события и анонсы без даты. |
| `cover`, `destination` | `Image \| null`, `Destination` | Обложка и переход. У партнёра обязателен внешний адрес. |

**`EventDetail`** содержит поля `EventCard` и следующие данные.

| Поле | Тип и назначение |
|---|---|
| `description` | string, описание мероприятия в Markdown. |
| `venue` | `{ name: string, address: string \| null, mapUrl: Url \| null, directions: string \| null } \| null`. |
| `schedule` | `{ id: string, startsAt: DateTime, endsAt: DateTime \| null, title: string, description: string \| null, track: string \| null, room: string \| null, speakerIds: string[] }[]`. |
| `speakers`, `organizers`, `partners` | `Person[]`, `Person[]`, `Partner[]` соответственно. |
| `faq`, `materials`, `chatUrl` | `{ question: string, answer: string }[]`, `{ type: video\|slides\|photos\|other, title: string, url: Url }[]`, `Url \| null`. |
| `registration` | `{ provider: "timepad", status: open\|closed, timepadEventId: string, fallbackUrl: Url } \| null`. `null` означает, что регистрация не настроена. |
| `speakerApplications` | `{ status: open\|closed, deadlineAt: DateTime \| null }`. |
| `volunteerTasks` | `VolunteerTaskCard[]`. Открытые задачи, связанные с мероприятием. |

`SpeakerTargetEvent = { id: string, slug: string, title: string, startsAt: DateTime | null, city: string | null, deadlineAt: DateTime | null }`.

Кнопка регистрации при `registration.status = open` открывает Timepad по `timepadEventId`. При проблеме со встраиванием используется `fallbackUrl`. Предзаполнение данными аккаунта выключено. Заказы, оплата и билеты обслуживаются Timepad. Личный кабинет MVP содержит заявки спикеров и волонтёров.

### Волонтёрские задачи

`VolunteerTaskCard = { id, title, summary, format, event, project, deadlineAt, estimatedMinutes, skills, remainingSlots, applicationStatus }`.

- `id`, `title`, `summary` — строки. `format: online|offline|null`.
- `event: EventRef | null`, `project: { id: string, title: string } | null`. Заполнено хотя бы одно из полей.
- `deadlineAt: DateTime`, `estimatedMinutes: integer | null`, `skills: Option[]`.
- `remainingSlots: integer` от нуля. `applicationStatus: open|closed`.
- `VolunteerTaskDetail` добавляет `description: string`, `conditions: string | null`, `shiftStartsAt: DateTime | null`, `shiftEndsAt: DateTime | null`, `publicContact: Contact | null`.

## 2. Аккаунт и профиль

У почтовых ссылок одноразовые токены с ограниченным сроком действия. Ссылки открывают страницу фронтенда, которая выполняет соответствующий POST по действию пользователя. Повторная отправка и смена адреса аннулируют прежние токены того же назначения. Сроки и лимиты задаются на сервере.

| Метод и путь | Доступ и вход | Успех и поля ответа | Дополнительные правила и ошибки |
|---|---|---|---|
| `POST /auth/register` | Публичный. `{ email: string, password: string, returnTo?: string }`. | `202 { nextStep: "verify_email" }`. Сервер ставит письмо активации в очередь и выдаёт временную защищённую cookie незавершённой регистрации. | Пароль от 8 символов. Повтор пароля проверяет фронтенд. Ответ для занятого адреса имеет тот же статус и форму, а сервер сохраняет текущий аккаунт. |
| `POST /auth/email/verify` | Публичный. `{ token: string }`. | `200 { user: Me, returnTo: string \| null }`, cookie новой сессии. | Активирует аккаунт и погашает токен. |
| `POST /auth/email/resend` | Публичный. `{ email: string }`. | `202 { accepted: true }`. | Нейтральный ответ для любого валидного адреса. Письмо отправляется только для ожидающей подтверждения регистрации. |
| `POST /auth/email/correction` | Cookie незавершённой регистрации. `{ newEmail: string }`. | `202 { nextStep: "verify_email" }`. | Аннулирует старую ссылку и инициирует письмо на новый адрес. Временная cookie истекла — `401 REGISTRATION_CONTEXT_EXPIRED`. Занятый адрес — `409 EMAIL_UNAVAILABLE`. |
| `POST /auth/login` | Публичный. `{ email: string, password: string, returnTo?: string }`. | `200 { user: Me, returnTo: string \| null }`, cookie новой сессии. | `401 INVALID_CREDENTIALS` при неверной паре, `403 EMAIL_NOT_VERIFIED` при правильном пароле для неподтверждённой почты. |
| `POST /auth/logout` | Сессия. Без тела. | `204`. | Завершает текущую сессию и очищает cookie. |
| `POST /auth/password/forgot` | Публичный. `{ email: string }`. | `202 { accepted: true }`. | Одинаковый ответ для известной и неизвестной почты. |
| `POST /auth/password/reset` | Публичный. `{ token: string, newPassword: string }`. | `204`. | Меняет пароль, гасит токен, отзывает прежние сессии. Пароль от 8 символов. |
| `GET /me` | Сессия. Без параметров. | `200 Me`. | Используется шапкой, кабинетом и формами заявок. |
| `PATCH /me/profile` | Сессия. Частичный объект полей `ProfileUpdate`. | `200 Profile`. | Отсутствующее поле сохраняет прежнее значение. `null` очищает необязательное поле, `[]` очищает список. Фото можно привязать только из собственной загрузки. |
| `POST /me/avatar` | Сессия. `multipart/form-data`, одно обязательное поле `file`. | `201 Avatar`. | JPEG, PNG или WebP, до 5 МБ. Сервер проверяет фактический тип и возможность декодирования. `413 FILE_TOO_LARGE`, `415 UNSUPPORTED_MEDIA_TYPE`, `422 INVALID_IMAGE`. |
| `POST /me/email-change` | Сессия. `{ newEmail: string }`. | `202 { accepted: true }`. | Старая почта действует до подтверждения. Занятый адрес — `409 EMAIL_UNAVAILABLE`. |
| `POST /me/email-change/confirm` | Сессия владельца. `{ token: string }`. | `204`. | Токен привязан к владельцу и новому адресу. Занятый к моменту подтверждения адрес — `409 EMAIL_UNAVAILABLE`. |
| `POST /me/password/change-request` | Сессия. Без тела. | `202 { accepted: true }`. | Отправляет ссылку на текущую подтверждённую почту. Завершение через `POST /auth/password/reset`. |
| `DELETE /me` | Сессия. `{ currentPassword: string }`. | `204` после принятия и фиксации удаления аккаунта и отмены заявок. | Неверный пароль — `403 INVALID_CURRENT_PASSWORD`. Сервер отзывает сессии, отменяет заявки со служебной причиной `account_deleted` и освобождает занятые места. Политика физического удаления и хранения записей согласуется перед запуском. |

Ручки подтверждения и сброса возвращают `422 TOKEN_INVALID`, если токен неверен, или `409 TOKEN_EXPIRED_OR_USED`, если ссылка истекла или уже использована. Клиент предлагает запросить новое письмо. Email проверяется по формату и сравнивается по нормализованному ключу. Пароли хранятся хешированными. Токены и пароли исключены из журналов и ответов.

### Модели аккаунта

`Me = { id: string, email: string, emailVerified: boolean, profile: Profile }`.

| Поле `Profile` | Тип | Вход в `ProfileUpdate` |
|---|---|---|
| `fullName` | string или null | `fullName?: string`. Для сохранения профиля итоговое значение должно быть непустым. У нового аккаунта до первого заполнения — `null`. |
| `city` | string или null | `city?: string \| null`. |
| `profession` | `Option \| null` | `professionId?: string \| null`, значение из справочника. |
| `bio`, `company` | string или null | Соответствующие необязательные поля, `null` очищает значение. |
| `programmingLanguages` | string[] | `programmingLanguages?: string[]`, список непустых тегов. |
| `links` | Url[] | `links?: Url[]`, список ссылок профиля. |
| `avatar` | `Avatar \| null` | `avatarId?: string \| null`, `null` удаляет фото из профиля. |

`Avatar = { id: string, url: Url, expiresAt: DateTime }`. URL приватный, с ограниченным сроком действия. `GET /me` возвращает актуальную ссылку. Загруженное фото привязывается при сохранении профиля. Непривязанные загрузки очищаются по сроку хранения.

## 3. Заявки

Создание и отзыв требуют активированной сессии. При входе или регистрации исходная задача или выбранное событие сохраняются через безопасный `returnTo`. Отправленные значения контактов сохраняются в заявке независимо от дальнейших правок профиля. Указанный в заявке спикера адрес используется для связи организатора, письмо о решении отправляется на подтверждённую почту аккаунта.

| Метод и путь | Вход | Успех и поля ответа | Дополнительные правила и ошибки |
|---|---|---|---|
| `POST /volunteer/tasks/{id}/applications` | `id: string` в пути. Тело `{ fullName: string, telegram: string, availability: string, comment?: string }`. | `201 VolunteerApplication` со статусом `pending`. | `409 ALREADY_APPLIED`, если для участника и задачи есть `pending`, `approved` или `rejected`. Если допуск по истории пройден, а срок или места закончились — `409 TASK_CLOSED`. |
| `POST /speaker/applications` | `SpeakerApplicationInput`. | `201 SpeakerApplication` со статусом `pending`. | Для цели `event` сервер проверяет публикацию и открытый приём. При закрытом приёме — `409 SPEAKER_CALL_CLOSED`. Для `talk_bank` приём действует постоянно. |
| `GET /me/applications` | `type: volunteer\|speaker`, пагинация. | `200 { items: VolunteerApplication[] \| SpeakerApplication[], nextCursor: string \| null }`. | Собственные заявки от новых к старым, включая отозванные. Пустая вкладка даёт `items: []`. |
| `POST /me/applications/{id}/withdraw` | `id: string` в пути. Без тела. | `200 VolunteerApplication` со статусом `withdrawn`. | Разрешено только владельцу волонтёрской заявки в статусе `pending`. При другом статусе или типе — `409 APPLICATION_NOT_WITHDRAWABLE`. |

### Поля заявки спикера

| Поле `SpeakerApplicationInput` | Тип | Обязательность и смысл |
|---|---|---|
| `target` | `{ type: "event", eventId: string } \| { type: "talk_bank" }` | Обязательно. `eventId` передаётся только для `event`. |
| `fullName`, `city` | string | Обязательные имя и фамилия, город. |
| `phone`, `email` | string | Обязательные телефон и почта. Телефон хранится в международном формате после нормализации, почта проверяется по формату. |
| `telegram` | string | Необязательно. `@username` или HTTPS-ссылка на профиль `t.me`. Для волонтёрской заявки это поле обязательно. |
| `title`, `description` | string | Обязательные название и описание доклада. |
| `bio`, `company`, `position` | string | Необязательные сведения о спикере. |
| `photoUrl` | Url | Необязательная ссылка на фото. |

`availability` в волонтёрской заявке — обязательный текст с доступным временем. `comment` — необязательный текст об опыте или уточнениях. Обязательные строки после удаления крайних пробелов должны оставаться непустыми.

### Поля ответов по заявкам

| Модель | Поля |
|---|---|
| `ApplicationBase` | `id: string`, `type: volunteer\|speaker`, `title: string`, `status: ApplicationStatus`, `submittedAt: DateTime`, `updatedAt: DateTime`, `organizerContact: Contact \| null`. Контакт выдаётся при одобрении, если заполнен. |
| `VolunteerApplication` | `ApplicationBase` с `type: "volunteer"`, `task: { id: string, title: string }`, `event: EventRef \| null`, `project: { id: string, title: string } \| null`. |
| `SpeakerApplication` | `ApplicationBase` с `type: "speaker"`, `target: { type: "event", event: EventRef } \| { type: "talk_bank" }`, `assignedEvent: EventRef \| null`. `assignedEvent` заполняется при назначении события докладу из банка. |
| `EventRef` | `id: string`, `slug: string`, `title: string`, `startsAt: DateTime \| null`, `isPast: boolean`. |

`ApplicationStatus` принимает `pending` («На рассмотрении»), `approved` («Одобрена»), `rejected` («Отклонена»), `withdrawn` («Отозвана») и `cancelled` («Отменена»). `withdrawn` применяется только к самостоятельному отзыву волонтёрской заявки. `cancelled` применяется при удалении аккаунта.

### Переходы, места и уведомления

1. Новая заявка получает `pending`. Участник может отозвать волонтёрскую заявку из этого состояния. После отзыва он может подать новую на ту же задачу при открытом приёме. Отозванная запись остаётся в истории.
2. Организатор переводит `pending` в `approved` или `rejected` через админку. После отказа новая заявка на ту же волонтёрскую задачу запрещена. Самостоятельный отзыв после решения недоступен.
3. Остаток мест равен вместимости задачи минус число действующих одобренных заявок. Приём закрывается при нулевом остатке или наступлении `deadlineAt`. Если отмена одобренной заявки освободила место до дедлайна, приём может открыться снова. Одобрение при нулевом остатке должно быть отклонено админкой.
4. Создание заявки, проверка дублей, отзыв, одобрение и освобождение места согласуются транзакционно. При одновременных решении и отзыве применяется только первый допустимый переход. После заполнения последнего места уже поданные заявки сохраняют свой статус до решения организатора.
5. Одобрение и отказ ставят письмо в очередь в той же операции, что и изменение статуса. Повтор обработки одного перехода не создаёт второе письмо. Сбой отправки подлежит повторной доставке, статус в кабинете остаётся актуальным.
6. Назначение события докладу из банка обновляет `assignedEvent` в кабинете. Исходная цель и текущий статус сохраняются. Удаление аккаунта отменяет его заявки и отзывает доступ к личным данным.

## 4. Зависимости и границы MVP

Админка поставляет опубликованный контент, справочники, вместимость и сроки задач, параметры регистрации и приёма докладов. Организаторам нужны операции принятия решения по заявке и назначения события докладу из банка. Почтовый сервис используется для активации, восстановления пароля, смены почты и отправки решений. Для аватаров требуется приватное файловое хранилище.

Тема, навигация, раскрытие архива, выбранный день и экран подтверждения отправки обслуживаются фронтендом. За рамками MVP — подкасты, недельный календарь, публичные профили, раздел «Мои события», Timepad-вебхуки, продуктовая аналитика, новости, рассылка и поощрения.
