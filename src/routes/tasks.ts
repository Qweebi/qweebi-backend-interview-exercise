import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { query } from '../db/index.js';
import { Task, CreateTaskRequest, UpdateTaskRequest } from '../types/index.js';

interface GetTaskParams {
  id: string;
}

export async function tasksRoutes(app: FastifyInstance) {
  // GET /tasks - List all tasks
  app.get('/', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await query<Task>('SELECT * FROM tasks ORDER BY created_at DESC');
      return result.rows;
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to fetch tasks',
      });
    }
  });

  // GET /tasks/:id - Get a task by ID
  app.get<{ Params: GetTaskParams }>('/:id', async (request: FastifyRequest<{ Params: GetTaskParams }>, reply: FastifyReply) => {
      const taskId = parseInt(request.params.id);

      if (isNaN(taskId)) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'Invalid task ID',
        });
      }

      try {
        const result = await query<Task>(
          'SELECT * FROM tasks WHERE id = $1',
          [taskId]
        );

        if (result.rows.length === 0) {
          return reply.status(404).send({
            error: 'Not Found',
            message: 'Task not found',
          });
        }

        return result.rows[0];
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to fetch task',
        });
      }
    }
  );

  // POST /tasks - Create a new task
  app.post<{ Body: CreateTaskRequest }>('/', async (request: FastifyRequest<{ Body: CreateTaskRequest }>, reply: FastifyReply) => {
      const { title, description, status, due_date } = request.body;

      // Validation
      if (!title) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'title is required',
        });
      }

      try {
        // Create task
        const result = await query<Task>(
          `INSERT INTO tasks (title, description, status, due_date)
           VALUES ($1, $2, $3, $4)
           RETURNING *`,
          [title, description || null, status || 'PENDING', due_date || null]
        );

        return reply.status(201).send(result.rows[0]);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to create task',
        });
      }
    }
  );

  // PATCH /tasks/:id - Update a task
  app.patch<{ Params: GetTaskParams; Body: UpdateTaskRequest }>('/:id', async (request: FastifyRequest<{ Params: GetTaskParams; Body: UpdateTaskRequest }>, reply: FastifyReply) => {
      const taskId = parseInt(request.params.id);
      const updates = request.body;

      if (isNaN(taskId)) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'Invalid task ID',
        });
      }

      if (Object.keys(updates).length === 0) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'No updates provided',
        });
      }

      try {
        // Check if task exists
        const taskCheck = await query('SELECT id FROM tasks WHERE id = $1', [taskId]);
        if (taskCheck.rows.length === 0) {
          return reply.status(404).send({
            error: 'Not Found',
            message: 'Task not found',
          });
        }

        // Build dynamic update query
        const fields = [];
        const values = [];
        let paramCount = 1;

        if (updates.title !== undefined) {
          fields.push(`title = $${paramCount++}`);
          values.push(updates.title);
        }
        if (updates.description !== undefined) {
          fields.push(`description = $${paramCount++}`);
          values.push(updates.description);
        }
        if (updates.status !== undefined) {
          fields.push(`status = $${paramCount++}`);
          values.push(updates.status);
        }
        if (updates.due_date !== undefined) {
          fields.push(`due_date = $${paramCount++}`);
          values.push(updates.due_date);
        }

        values.push(taskId);

        const result = await query<Task>(
          `UPDATE tasks SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
          values
        );

        return result.rows[0];
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to update task',
        });
      }
    }
  );

  // DELETE /tasks/:id - Delete a task
  app.delete<{ Params: GetTaskParams }>('/:id', async (request: FastifyRequest<{ Params: GetTaskParams }>, reply: FastifyReply) => {
      const taskId = parseInt(request.params.id);

      if (isNaN(taskId)) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'Invalid task ID',
        });
      }

      try {
        const result = await query('DELETE FROM tasks WHERE id = $1 RETURNING id', [taskId]);

        if (result.rows.length === 0) {
          return reply.status(404).send({
            error: 'Not Found',
            message: 'Task not found',
          });
        }

        return reply.status(204).send();
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to delete task',
        });
      }
    }
  );
}
