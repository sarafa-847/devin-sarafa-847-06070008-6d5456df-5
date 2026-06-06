import { formatDate, generateSlug } from '../utils/formatting';
import { validateEmail, sanitizeInput } from '../utils/validation';
import { buildSuccessResponse, buildErrorResponse, ApiResponse } from '../utils/apiResponse';
import { paginate, PaginatedResult } from '../utils/pagination';
import { withRetry } from '../utils/async';
import { User } from '../models';

export async function getUsers(page: number = 1, pageSize: number = 10): Promise<ApiResponse<PaginatedResult<User>>> {
  try {
    const users: User[] = [];
    const result = paginate(users, page, pageSize);
    return buildSuccessResponse(result);
  } catch (error) {
    return buildErrorResponse((error as Error).message);
  }
}

export async function createUser(name: string, email: string, role: string): Promise<ApiResponse<User>> {
  const sanitizedName = sanitizeInput(name);
  const sanitizedEmail = sanitizeInput(email);

  if (!validateEmail(sanitizedEmail)) {
    return buildErrorResponse('Invalid email address');
  }

  try {
    const user: User = {
      id: generateSlug(sanitizedName) + '-' + Date.now(),
      name: sanitizedName,
      email: sanitizedEmail,
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return buildSuccessResponse(user);
  } catch (error) {
    return buildErrorResponse((error as Error).message);
  }
}

export async function fetchUserFromApi(userId: string): Promise<ApiResponse<User>> {
  return withRetry(async () => {
    const user: User = {
      id: userId,
      name: 'Test User',
      email: 'test@example.com',
      role: 'user',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return buildSuccessResponse(user);
  });
}
