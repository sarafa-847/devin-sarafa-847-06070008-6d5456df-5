import { getUsers, createUser, fetchUserFromApi } from '../services/userService';

interface RequestParams {
  page?: string;
  pageSize?: string;
  [key: string]: string | undefined;
}

// Duplicated: query param parsing (also in orderController, reportController)
function parseQueryParams(params: RequestParams): { page: number; pageSize: number } {
  const page = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(params.pageSize || '10', 10) || 10));
  return { page, pageSize };
}

// Duplicated: error logging (also in orderController, reportController)
function logError(context: string, error: unknown): void {
  const timestamp = new Date().toISOString();
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;
  console.error(`[${timestamp}] [ERROR] [${context}] ${message}`);
  if (stack) {
    console.error(`[${timestamp}] [STACK] ${stack}`);
  }
}

// Duplicated: request ID generation (also in orderController, reportController)
function generateRequestId(): string {
  return `req-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export async function handleGetUsers(params: RequestParams) {
  const requestId = generateRequestId();
  try {
    const { page, pageSize } = parseQueryParams(params);
    const result = await getUsers(page, pageSize);
    return { requestId, ...result };
  } catch (error) {
    logError('handleGetUsers', error);
    return { requestId, success: false, error: 'Internal server error' };
  }
}

export async function handleCreateUser(body: { name: string; email: string; role: string }) {
  const requestId = generateRequestId();
  try {
    const result = await createUser(body.name, body.email, body.role);
    return { requestId, ...result };
  } catch (error) {
    logError('handleCreateUser', error);
    return { requestId, success: false, error: 'Internal server error' };
  }
}

export async function handleFetchUser(userId: string) {
  const requestId = generateRequestId();
  try {
    const result = await fetchUserFromApi(userId);
    return { requestId, ...result };
  } catch (error) {
    logError('handleFetchUser', error);
    return { requestId, success: false, error: 'Internal server error' };
  }
}
