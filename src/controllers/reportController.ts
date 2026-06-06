import { getReports, createReport } from '../services/reportService';
import { parseQueryParams, generateRequestId, RequestParams } from '../utils/request';
import { logError } from '../utils/logger';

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
