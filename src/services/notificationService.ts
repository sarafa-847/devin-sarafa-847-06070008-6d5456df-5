import { formatDate, truncateText } from '../utils/formatting';
import { validateEmail, sanitizeInput } from '../utils/validation';
import { buildSuccessResponse, buildErrorResponse, ApiResponse } from '../utils/apiResponse';
import { withRetry } from '../utils/async';
import { Notification } from '../models';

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
