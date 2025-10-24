import { Type } from '@sinclair/typebox';

export const TaskIdParams = Type.Object({ id: Type.String() });

export const StatusEnum = Type.Union([
  Type.Literal('PENDING'),
  Type.Literal('IN_PROGRESS'),
  Type.Literal('COMPLETED'),
]);

export const PriorityEnum = Type.Union([
  Type.Literal('LOW'),
  Type.Literal('MEDIUM'),
  Type.Literal('HIGH'),
]);

export const TaskCreateBody = Type.Object(
  {
    title: Type.String(),
    description: Type.Optional(Type.String()),
    status: Type.Optional(StatusEnum),
    priority: Type.Optional(PriorityEnum),
  },
  { additionalProperties: false }
);

export const TaskUpdateBody = Type.Partial(TaskCreateBody);

export const TaskResponse = Type.Object({
  id: Type.String(),
  title: Type.String(),
  description: Type.Union([Type.String(), Type.Null()]),
  status: StatusEnum,
  priority: PriorityEnum,
  createdAt: Type.String({ format: 'date-time' }),
  updatedAt: Type.String({ format: 'date-time' }),
});

export const PaginationQuery = Type.Object({
  page: Type.Optional(Type.Integer({ minimum: 1 })),
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 100 })),
  status: Type.Optional(StatusEnum),
  priority: Type.Optional(PriorityEnum),
  q: Type.Optional(Type.String()),
  createdFrom: Type.Optional(Type.String({ format: 'date-time' })),
  createdTo: Type.Optional(Type.String({ format: 'date-time' })),
  updatedFrom: Type.Optional(Type.String({ format: 'date-time' })),
  updatedTo: Type.Optional(Type.String({ format: 'date-time' })),
  sortBy: Type.Optional(Type.Union([
    Type.Literal('updatedAt'),
    Type.Literal('createdAt'),
    Type.Literal('title'),
    Type.Literal('status'),
    Type.Literal('priority'),
  ])),
  order: Type.Optional(Type.Union([Type.Literal('asc'), Type.Literal('desc')])),
});

export const PaginatedTaskResponse = Type.Object({
  data: Type.Array(TaskResponse),
  meta: Type.Object({
    page: Type.Integer({ minimum: 1 }),
    limit: Type.Integer({ minimum: 1, maximum: 100 }),
    total: Type.Integer({ minimum: 0 }),
    pages: Type.Integer({ minimum: 0 }),
  })
});
