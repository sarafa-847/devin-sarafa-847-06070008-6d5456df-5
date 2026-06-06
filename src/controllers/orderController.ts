import { getOrders, createOrder, fetchOrderFromApi } from '../services/orderService';
import { parseQueryParams, generateRequestId, RequestParams } from '../utils/request';
import { logError } from '../utils/logger';

interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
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
