import { getTodoStats } from '@/features/todos/actions';
import { createValidatedRouteHandler } from '@/services/api/route-validation';
import { TodoStatsQuerySchema } from '@/features/todos/validation';

export const GET = createValidatedRouteHandler(
  { 
    auth: 'private',
    query: TodoStatsQuerySchema 
  },
  async ({ query }) => {
    const stats = await getTodoStats(query.userId);
    return NextResponse.json({ success: true, data: stats });
  }
);
