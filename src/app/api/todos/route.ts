import { getTodos, createTodo } from '@/features/todos/actions';
import { createValidatedRouteHandler } from '@/services/api/route-validation';
import { TodoQuerySchema, CreateTodoSchema } from '@/features/todos/validation';

export const GET = createValidatedRouteHandler(
  { 
    auth: 'private',
    query: TodoQuerySchema 
  },
  async ({ query }) => {
    const filters = query.userId || query.completed !== undefined
      ? {
          user_id: query.userId,
          completed: query.completed,
        }
      : undefined;

    const todos = await getTodos(filters);
    return NextResponse.json({ success: true, data: todos });
  }
);

export const POST = createValidatedRouteHandler(
  { 
    auth: 'private',
    body: CreateTodoSchema 
  },
  async ({ body }) => {
    const todo = await createTodo(body);
    return NextResponse.json({ success: true, data: todo }, { status: 201 });
  }
);
