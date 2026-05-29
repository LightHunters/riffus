import prisma from "@/lib/prisma";
import { toOrderDTO } from "@/modules/orders/mappers";
import {
  createOrder,
  deleteOrderById,
  getNextQueuePosition,
  getOrderById,
  listOrders,
  normalizeQueuedOrderPositions,
  reorderQueuedOrders,
  updateOrderStatus,
} from "@/modules/orders/repository";
import { OrderDTO, OrderStatus } from "@/modules/orders/types";

export async function createSongOrder(userId: string, songId: string): Promise<OrderDTO> {
  const [user, song] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.song.findUnique({ where: { id: songId } }),
  ]);

  if (!user) {
    throw new Error("User not found");
  }
  if (!song) {
    throw new Error("Song not found");
  }

  const queuePosition = await getNextQueuePosition();
  const order = await createOrder(userId, songId, queuePosition);
  return toOrderDTO(order);
}

export async function getOrders(status?: string): Promise<OrderDTO[]> {
  const orders = await listOrders(status);
  return orders.map(toOrderDTO);
}

export async function setOrderStatus(orderId: string, status: OrderStatus): Promise<OrderDTO | null> {
  const updated = await updateOrderStatus(orderId, status);
  return updated ? toOrderDTO(updated) : null;
}

export async function reorderQueue(orderedIds: string[]): Promise<void> {
  await reorderQueuedOrders(orderedIds);
}

export async function deleteOrder(orderId: string): Promise<boolean> {
  const deleted = await deleteOrderById(orderId);
  if (!deleted) {
    return false;
  }

  if (deleted.status === "queued") {
    await normalizeQueuedOrderPositions();
  }

  return true;
}
