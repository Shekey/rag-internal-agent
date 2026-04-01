import { todoRepository } from '@/features/todos/domain';
import { updateTodo, deleteTodo } from '@/features/todos/actions';
import { createValidatedRouteHandler } from '@/services/api/route-validation';
import { TodoIdParamsSchema, UpdateTodoSchema } from '@/features/todos/validation';

export const GET = createValidatedRouteHandler(
  { 
    auth: 'private',
    params: TodoIdParamsSchema 
  },
  async ({ params }) => {
    const todo = await todoRepository.findOne(params.id);

    if (!todo) {
      return NextResponse.json({ success: false, error: 'Todo not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: todo });
  }
);

export const PATCH = createValidatedRouteHandler(
  { 
    auth: 'private',
    params: TodoIdParamsSchema, 
    body: UpdateTodoSchema 
  },
  async ({ params, body }) => {
    const todo = await updateTodo(params.id, body);
    return NextResponse.json({ success: true, data: todo });
  }
);

export const DELETE = createValidatedRouteHandler(
  { 
    auth: 'private',
    params: TodoIdParamsSchema 
  },
  async ({ params }) => {
    await deleteTodo(params.id);
    return NextResponse.json({ success: true, message: 'Deleted' });
  }
);
