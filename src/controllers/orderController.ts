import { getOrders, createOrder, fetchOrderFromApi } from '../services/orderService';

interface RequestParams {
  page?: string;
  pageSize?: string;
  [key: string]: string | undefined;
}

interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

// Duplicated: query param parsing (also in userController, reportController)
function parseQueryParams(params: RequestParams): { page: number; pageSize: number } {
  const page = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(params.pageSize || '10', 10) || 10));
  return { page, pageSize };
}

// Duplicated: error logging (also in userController, reportController)
function logError(context: string, error: unknown): void {
  const timestamp = new Date().toISOString();
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;
  console.error(`[${timestamp}] [ERROR] [${context}] ${message}`);
  if (stack) {
    console.error(`[${timestamp}] [STACK] ${stack}`);
  }
}

// Duplicated: request ID generation (also in userController, reportController)
function generateRequestId(): string {
  return `req-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export async function handleGetOrders(params: RequestParams) {
  const requestId = generateRequestId();
  try {
    const { page, pageSize } = parseQueryParams(params);
    const result = await getOrders(page, pageSize);
    return { requestId, ...result };
  } catch (error) {
    logError('handleGetOrders', error);
    return { requestId, success: false, error: 'Internal server error' };
  }
}

export async function handleCreateOrder(body: { userId: string; items: OrderItem[]; email: string }) {
  const requestId = generateRequestId();
  try {
    const result = await createOrder(body.userId, body.items, body.email);
    return { requestId, ...result };
  } catch (error) {
    logError('handleCreateOrder', error);
    return { requestId, success: false, error: 'Internal server error' };
  }
}

export async function handleFetchOrder(orderId: string) {
  const requestId = generateRequestId();
  try {
    const result = await fetchOrderFromApi(orderId);
    return { requestId, ...result };
  } catch (error) {
    logError('handleFetchOrder', error);
    return { requestId, success: false, error: 'Internal server error' };
  }
}
