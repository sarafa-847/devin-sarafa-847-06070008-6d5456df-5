import { getUsers, createUser, fetchUserFromApi } from '../services/userService';
import { parseQueryParams, generateRequestId, RequestParams } from '../utils/request';
import { logError } from '../utils/logger';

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
