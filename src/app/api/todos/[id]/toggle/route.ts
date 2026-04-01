import { toggleTodo } from '@/features/todos/actions';
import { createValidatedRouteHandler } from '@/services/api/route-validation';
import { TodoIdParamsSchema } from '@/features/todos/validation';

export const POST = createValidatedRouteHandler(
  { 
    auth: 'private',
    params: TodoIdParamsSchema 
  },
  async ({ params }) => {
    const todo = await toggleTodo(params.id);
    return NextResponse.json({ success: true, data: todo });
  }
);
