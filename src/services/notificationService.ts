interface Notification {
  id: string;
  userId: string;
  message: string;
  channel: 'email' | 'sms' | 'push';
  status: 'pending' | 'sent' | 'failed';
  createdAt: Date;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

// Duplicated: email validation (also in userService, orderService)
function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Duplicated: API response builder (also in userService, orderService, reportService)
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

// Duplicated: string sanitization (also in userService, orderService)
function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// Duplicated: retry logic (also in userService, orderService)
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

// Duplicated: string truncation (also in reportService)
function truncateText(text: string, maxLength: number = 100): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

// Duplicated: date formatting (also in userService, orderService, reportService)
function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

export async function sendNotification(userId: string, message: string, channel: 'email' | 'sms' | 'push', email?: string): Promise<ApiResponse<Notification>> {
  const sanitizedMessage = sanitizeInput(message);
  const truncatedMessage = truncateText(sanitizedMessage, 160);

  if (channel === 'email' && email) {
    if (!validateEmail(email)) {
      return buildErrorResponse('Invalid email address for notification');
    }
  }

  try {
    const notification: Notification = {
      id: `notif-${userId}-${Date.now()}`,
      userId,
      message: truncatedMessage,
      channel,
      status: 'pending',
      createdAt: new Date(),
    };

    return buildSuccessResponse(notification);
  } catch (error) {
    return buildErrorResponse((error as Error).message);
  }
}

export async function sendNotificationWithRetry(userId: string, message: string, channel: 'email' | 'sms' | 'push'): Promise<ApiResponse<Notification>> {
  return withRetry(async () => {
    return sendNotification(userId, message, channel);
  });
}

export function getNotificationLog(notification: Notification): string {
  return `[${formatDate(notification.createdAt)}] ${notification.channel}: ${notification.message} (${notification.status})`;
}

export { validateEmail, sanitizeInput, withRetry, truncateText, formatDate };
