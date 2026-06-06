export interface RequestParams {
  page?: string;
  pageSize?: string;
  [key: string]: string | undefined;
}

export function parseQueryParams(params: RequestParams): { page: number; pageSize: number } {
  const page = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(params.pageSize || '10', 10) || 10));
  return { page, pageSize };
}

export function generateRequestId(): string {
  return `req-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
