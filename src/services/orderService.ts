import { formatDate, formatCurrency, generateSlug } from '../utils/formatting';
import { validateEmail, sanitizeInput } from '../utils/validation';
import { buildSuccessResponse, buildErrorResponse, ApiResponse } from '../utils/apiResponse';
import { paginate, PaginatedResult } from '../utils/pagination';
import { withRetry } from '../utils/async';
import { Order, OrderItem } from '../models';

export async function getOrders(page: number = 1, pageSize: number = 10): Promise<ApiResponse<PaginatedResult<Order>>> {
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
