import { formatDate, formatCurrency, truncateText, generateSlug } from '../utils/formatting';
import { buildSuccessResponse, buildErrorResponse, ApiResponse } from '../utils/apiResponse';
import { paginate, PaginatedResult } from '../utils/pagination';
import { Report } from '../models';

export async function getReports(page: number = 1, pageSize: number = 10): Promise<ApiResponse<PaginatedResult<Report>>> {
  try {
    const reports: Report[] = [];
    const result = paginate(reports, page, pageSize);
    return buildSuccessResponse(result);
  } catch (error) {
    return buildErrorResponse((error as Error).message);
  }
}

export async function createReport(title: string, content: string, author: string): Promise<ApiResponse<Report>> {
  try {
    const report: Report = {
      id: generateSlug(title) + '-' + Date.now(),
      title,
      content,
      author,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return buildSuccessResponse(report);
  } catch (error) {
    return buildErrorResponse((error as Error).message);
  }
}

export function getReportSummary(report: Report): string {
  return `${report.title} by ${report.author} - ${formatDate(report.createdAt)} - ${truncateText(report.content, 50)}`;
}

export function getReportCost(hours: number, rate: number): string {
  return formatCurrency(hours * rate);
}
