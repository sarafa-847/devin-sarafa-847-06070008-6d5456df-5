interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

// Duplicated: date formatting (also in orderService, reportService)
function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// Duplicated: email validation (also in orderService, notificationService)
function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Duplicated: API response builder (also in orderService, reportService)
function buildSuccessResponse<T>(data: T): ApiResponse<T> {
  return {
    success: true,
    data,
    timestamp: new Date().toISOString(),
  };
}

function buildErrorResponse(error: string): ApiResponse<never> {
  return {
    success: false,
    error,
    timestamp: new Date().toISOString(),
  };
}

// Duplicated: string sanitization (also in orderService, notificationService)
function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// Duplicated: pagination logic (also in orderService, reportService)
function paginate<T>(items: T[], page: number, pageSize: number): { data: T[]; total: number; page: number; pageSize: number; totalPages: number } {
  const total = items.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;
  const data = items.slice(start, start + pageSize);
  return { data, total, page, pageSize, totalPages };
}

// Duplicated: retry logic (also in orderService, notificationService)
async function withRetry<T>(fn: () => Promise<T>, maxRetries: number = 3, delay: number = 1000): Promise<T> {
  let lastError: Error | undefined;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, delay * attempt));
      }
    }
  }
  throw lastError;
}

// Duplicated: slug generation (also in orderService, reportService)
function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function getUsers(page: number = 1, pageSize: number = 10): Promise<ApiResponse<ReturnType<typeof paginate>>> {
  try {
    const users: User[] = []; // would fetch from DB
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
    // simulate API call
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

export { formatDate, validateEmail, sanitizeInput, paginate, generateSlug, withRetry };
