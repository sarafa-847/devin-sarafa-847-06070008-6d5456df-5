interface Report {
  id: string;
  title: string;
  content: string;
  author: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

// Duplicated: date formatting (also in userService, orderService)
function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// Duplicated: API response builder (also in userService, orderService)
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

// Duplicated: pagination logic (also in userService, orderService)
function paginate<T>(items: T[], page: number, pageSize: number): { data: T[]; total: number; page: number; pageSize: number; totalPages: number } {
  const total = items.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;
  const data = items.slice(start, start + pageSize);
  return { data, total, page, pageSize, totalPages };
}

// Duplicated: slug generation (also in userService, orderService)
function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Duplicated: currency formatting (also in orderService)
function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

// Duplicated: string truncation (also in notificationService)
function truncateText(text: string, maxLength: number = 100): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

export async function getReports(page: number = 1, pageSize: number = 10): Promise<ApiResponse<ReturnType<typeof paginate>>> {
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

export { formatDate, paginate, generateSlug, formatCurrency, truncateText };
