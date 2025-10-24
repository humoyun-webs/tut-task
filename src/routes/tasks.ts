import { FastifyInstance } from 'fastify';
import { TaskIdParams, TaskCreateBody, TaskUpdateBody, TaskResponse, PaginationQuery, PaginatedTaskResponse } from '../modules/tasks/schemas';
import { listTasks, getTask, createTask, updateTask, deleteTask } from '../modules/tasks/controller';

export default async function tasksRoutes(app: FastifyInstance) {
  app.get('/', { schema: { querystring: PaginationQuery, response: { 200: PaginatedTaskResponse } } }, async (req) => listTasks(app, req));

  app.get('/:id', { schema: { params: TaskIdParams, response: { 200: TaskResponse } } }, async (req) => getTask(app, req));

  app.post('/', { schema: { body: TaskCreateBody, response: { 201: TaskResponse } } }, async (req, reply) => createTask(app, req, reply));

  app.put('/:id', { schema: { params: TaskIdParams, body: TaskUpdateBody, response: { 200: TaskResponse } } }, async (req) => updateTask(app, req));

  app.delete('/:id', { schema: { params: TaskIdParams } }, async (req, reply) => deleteTask(app, req, reply));
}
