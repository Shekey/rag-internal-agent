// Types

export interface TodoAPI {
  id: string;
  title: string;
  completed: boolean;
  user_id: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * In-memory mock database for todos.
 * In production, this would be replaced with actual API calls.
 */
const mockDB: TodoAPI[] = [
  {
    id: 'seed-1',
    title: 'Learn Next.js 15',
    completed: false,
    user_id: 'user-1',
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    id: 'seed-2',
    title: 'Build clean architecture',
    completed: true,
    user_id: 'user-1',
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    id: 'seed-3',
    title: 'Implement TanStack Query',
    completed: false,
    user_id: 'user-1',
    created_at: new Date(),
    updated_at: new Date(),
  },
];

/**
 * Todo client with CRUD operations.
 * Returns raw API types — domain transformation happens in the repository via Zod.
 */
export const todoClient = {
  async findMany(filters?: { user_id?: string; completed?: boolean }): Promise<TodoAPI[]> {
    return mockDB.filter((todo) => {
      if (filters?.user_id && todo.user_id !== filters.user_id) return false;
      if (filters?.completed !== undefined && todo.completed !== filters.completed) return false;
      return true;
    });
  },

  async findOne(id: string): Promise<TodoAPI | null> {
    return mockDB.find((todo) => todo.id === id) ?? null;
  },

  async create(input: { title: string; completed: boolean; user_id: string }): Promise<TodoAPI> {
    const newTodo: TodoAPI = {
      id: crypto.randomUUID(),
      title: input.title,
      completed: input.completed,
      user_id: input.user_id,
      created_at: new Date(),
      updated_at: new Date(),
    };

    mockDB.push(newTodo);
    return newTodo;
  },

  async update(id: string, data: Partial<Pick<TodoAPI, 'title' | 'completed'>>): Promise<TodoAPI | null> {
    const index = mockDB.findIndex((todo) => todo.id === id);
    if (index === -1) return null;

    mockDB[index] = {
      ...mockDB[index],
      ...data,
      updated_at: new Date(),
    };

    return mockDB[index];
  },

  async delete(id: string): Promise<boolean> {
    const index = mockDB.findIndex((todo) => todo.id === id);
    if (index === -1) return false;

    mockDB.splice(index, 1);
    return true;
  },
};
