import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

export async function listTasks(app: FastifyInstance, request: FastifyRequest) {
  const {
    page = 1,
    limit = 10,
    status,
    priority,
    q,
    createdFrom,
    createdTo,
    updatedFrom,
    updatedTo,
    sortBy = 'updatedAt',
    order = 'desc',
  } = (request.query as {
    page?: number;
    limit?: number;
    status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
    q?: string;
    createdFrom?: string;
    createdTo?: string;
    updatedFrom?: string;
    updatedTo?: string;
    sortBy?: 'updatedAt' | 'createdAt' | 'title' | 'status' | 'priority';
    order?: 'asc' | 'desc';
  }) ?? {};

  const p = Math.max(1, Number(page));
  const l = Math.min(100, Math.max(1, Number(limit)));
  const skip = (p - 1) * l;

  const parsedCreatedFrom = createdFrom ? new Date(createdFrom) : undefined;
  const parsedCreatedTo = createdTo ? new Date(createdTo) : undefined;
  const parsedUpdatedFrom = updatedFrom ? new Date(updatedFrom) : undefined;
  const parsedUpdatedTo = updatedTo ? new Date(updatedTo) : undefined;

  const where: any = {};
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (q) where.title = { contains: q, mode: 'insensitive' };
  if (parsedCreatedFrom || parsedCreatedTo) {
    where.createdAt = {
      ...(parsedCreatedFrom ? { gte: parsedCreatedFrom } : {}),
      ...(parsedCreatedTo ? { lte: parsedCreatedTo } : {}),
    };
  }
  if (parsedUpdatedFrom || parsedUpdatedTo) {
    where.updatedAt = {
      ...(parsedUpdatedFrom ? { gte: parsedUpdatedFrom } : {}),
      ...(parsedUpdatedTo ? { lte: parsedUpdatedTo } : {}),
    };
  }

  const [total, data] = await Promise.all([
    app.prisma.task.count({ where }),
    app.prisma.task.findMany({
      where,
      skip,
      take: l,
      orderBy: { [sortBy]: order } as any,
    }),
  ]);

  const pages = Math.ceil(total / l) || 0;
  return {
    data,
    meta: { page: p, limit: l, total, pages },
  };
}

export async function getTask(app: FastifyInstance, request: FastifyRequest) {
  const { id } = request.params as { id: string };
  const task = await app.prisma.task.findUnique({ where: { id } });
  if (!task) throw app.httpErrors.notFound('Task not found');
  return task;
}

export async function createTask(app: FastifyInstance, request: FastifyRequest, reply: FastifyReply) {
  const { title, description, status, priority } = request.body as {
    title: string;
    description?: string;
    status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  };
  const created = await app.prisma.task.create({ data: { title, description, status, priority } });
  reply.code(201);
  return created;
}

export async function updateTask(app: FastifyInstance, request: FastifyRequest) {
  const { id } = request.params as { id: string };
  const data = request.body as {
    title?: string;
    description?: string;
    status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  };

  const exists = await app.prisma.task.findUnique({ where: { id } });
  if (!exists) throw app.httpErrors.notFound('Task not found');

  return app.prisma.task.update({ where: { id }, data });
}

export async function deleteTask(app: FastifyInstance, request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const exists = await app.prisma.task.findUnique({ where: { id } });
  if (!exists) throw app.httpErrors.notFound('Task not found');
  await app.prisma.task.delete({ where: { id } });
  reply.code(204);
}
