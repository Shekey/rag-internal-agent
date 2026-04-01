import { todoClient } from './clients/todos';
import { recipeClient } from './clients/recipes';
import { contactClient } from './clients/contacts';
import { userClient } from './clients/users';
import { sessionClient } from './clients/sessions';

export const clients = {
  todo: todoClient,
  recipe: recipeClient,
  contact: contactClient,
  user: userClient,
  session: sessionClient,
};

export { ApiError, type ApiResult } from './clients/base';
export * from './clients/recipes';
export * from './clients/contacts';
export * from './clients/users';
export * from './clients/sessions';
