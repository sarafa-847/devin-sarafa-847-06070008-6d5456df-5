interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  total: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

// Duplicated: date formatting (also in userService, reportService)
function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// Duplicated: email validation (also in userService, notificationService)
function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Duplicated: API response builder (also in userService, reportService)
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

// Duplicated: string sanitization (also in userService, notificationService)
function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// Duplicated: pagination logic (also in userService, reportService)
function paginate<T>(items: T[], page: number, pageSize: number): { data: T[]; total: number; page: number; pageSize: number; totalPages: number } {
  const total = items.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;
  const data = items.slice(start, start + pageSize);
  return { data, total, page, pageSize, totalPages };
}

// Duplicated: retry logic (also in userService, notificationService)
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

// Duplicated: slug generation (also in userService, reportService)
function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Duplicated: currency formatting (also in reportService)
function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export async function getOrders(page: number = 1, pageSize: number = 10): Promise<ApiResponse<ReturnType<typeof paginate>>> {
  try {
    const orders: Order[] = [];
    const result = paginate(orders, page, pageSize);
    return buildSuccessResponse(result);
  } catch (error) {
    return buildErrorResponse((error as Error).message);
  }
}

export async function createOrder(userId: string, items: OrderItem[], email: string): Promise<ApiResponse<Order>> {
  const sanitizedEmail = sanitizeInput(email);

  if (!validateEmail(sanitizedEmail)) {
    return buildErrorResponse('Invalid email for order confirmation');
  }

  try {
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order: Order = {
      id: generateSlug(`order-${userId}`) + '-' + Date.now(),
      userId,
      items,
      total,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return buildSuccessResponse(order);
  } catch (error) {
    return buildErrorResponse((error as Error).message);
  }
}

export async function fetchOrderFromApi(orderId: string): Promise<ApiResponse<Order>> {
  return withRetry(async () => {
    const order: Order = {
      id: orderId,
      userId: 'user-1',
      items: [],
      total: 0,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return buildSuccessResponse(order);
  });
}

export function getOrderSummary(order: Order): string {
  return `Order ${order.id} - ${formatCurrency(order.total)} - ${formatDate(order.createdAt)}`;
}

export { formatDate, validateEmail, sanitizeInput, paginate, generateSlug, withRetry, formatCurrency };
