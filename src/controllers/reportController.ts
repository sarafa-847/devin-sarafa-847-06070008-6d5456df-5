import { getReports, createReport } from '../services/reportService';

interface RequestParams {
  page?: string;
  pageSize?: string;
  [key: string]: string | undefined;
}

// Duplicated: query param parsing (also in userController, orderController)
function parseQueryParams(params: RequestParams): { page: number; pageSize: number } {
  const page = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(params.pageSize || '10', 10) || 10));
  return { page, pageSize };
}

// Duplicated: error logging (also in userController, orderController)
function logError(context: string, error: unknown): void {
  const timestamp = new Date().toISOString();
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;
  console.error(`[${timestamp}] [ERROR] [${context}] ${message}`);
  if (stack) {
    console.error(`[${timestamp}] [STACK] ${stack}`);
  }
}

// Duplicated: request ID generation (also in userController, orderController)
function generateRequestId(): string {
  return `req-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export async function handleGetReports(params: RequestParams) {
  const requestId = generateRequestId();
  try {
    const { page, pageSize } = parseQueryParams(params);
    const result = await getReports(page, pageSize);
    return { requestId, ...result };
  } catch (error) {
    logError('handleGetReports', error);
    return { requestId, success: false, error: 'Internal server error' };
  }
}

export async function handleCreateReport(body: { title: string; content: string; author: string }) {
  const requestId = generateRequestId();
  try {
    const result = await createReport(body.title, body.content, body.author);
    return { requestId, ...result };
  } catch (error) {
    logError('handleCreateReport', error);
    return { requestId, success: false, error: 'Internal server error' };
  }
}
