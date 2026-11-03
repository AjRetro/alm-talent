"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export interface CreateNotificationParams {
  userId: string;
  title: string;
  message: string;
  type: "EVENT_DIRECT_TAG" | "ROLE_BROADCAST" | "BID_INTEREST" | "BID_ACCEPTED" | "BID_REJECTED" | string;
  link?: string;
}

/**
 * Fetch latest notifications for a given user.
 */
export async function getUserNotifications(userId: string) {
  if (!userId) {
    return { success: false, error: "Missing userId", notifications: [], unreadCount: 0 };
  }

  try {
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 30,
    });

    const unreadCount = await prisma.notification.count({
      where: { userId, read: false },
    });

    return {
      success: true,
      notifications,
      unreadCount,
    };
  } catch (error: any) {
    console.error("Error fetching notifications:", error);
    return {
      success: false,
      error: error?.message || "Failed to fetch notifications",
      notifications: [],
      unreadCount: 0,
    };
  }
}

/**
 * Create a new notification for a user.
 */
export async function createNotification(params: CreateNotificationParams) {
  const { userId, title, message, type, link } = params;

  if (!userId || !title || !message) {
    return { success: false, error: "Missing required notification fields" };
  }

  try {
    const notification = await prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        link: link || null,
      },
    });

    return { success: true, notification };
  } catch (error: any) {
    console.error("Error creating notification:", error);
    return { success: false, error: error?.message || "Failed to create notification" };
  }
}

/**
 * Mark a single notification as read.
 */
export async function markNotificationAsRead(notificationId: string) {
  if (!notificationId) {
    return { success: false, error: "Missing notificationId" };
  }

  try {
    await prisma.notification.update({
      where: { id: notificationId },
      data: { read: true },
    });

    return { success: true };
  } catch (error: any) {
    console.error("Error marking notification as read:", error);
    return { success: false, error: error?.message || "Failed to mark notification as read" };
  }
}

/**
 * Mark all unread notifications for a user as read.
 */
export async function markAllNotificationsAsRead(userId: string) {
  if (!userId) {
    return { success: false, error: "Missing userId" };
  }

  try {
    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });

    return { success: true };
  } catch (error: any) {
    console.error("Error marking all notifications as read:", error);
    return { success: false, error: error?.message || "Failed to mark all as read" };
  }
}

