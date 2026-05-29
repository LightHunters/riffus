import prisma from "@/lib/prisma";

export async function getNextQueuePosition() {
  const order = await prisma.order.findFirst({
    where: { status: "queued" },
    orderBy: { queuePosition: "desc" },
    select: { queuePosition: true },
  });

  return (order?.queuePosition ?? 0) + 1;
}

export async function createOrder(userId: string, songId: string, queuePosition: number) {
  return prisma.order.create({
    data: {
      userId,
      songId,
      status: "queued",
      queuePosition,
    },
    include: {
      user: true,
      song: true,
    },
  });
}

export async function listOrders(status?: string): Promise<any[]> {
  const where =
    status === "queued" || status === "playing" || status === "completed"
      ? { status: status as "queued" | "playing" | "completed" }
      : undefined;

  return prisma.order.findMany({
    where,
    orderBy: [{ queuePosition: "asc" }, { createdAt: "asc" }],
    include: {
      user: true,
      song: true,
    },
  });
}

export async function getOrderById(orderId: string): Promise<any> {
  return prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: true,
      song: true,
    },
  });
}

export async function updateOrderStatus(orderId: string, status: "queued" | "playing" | "completed") {
  return prisma.order.update({
    where: { id: orderId },
    data: { status },
    include: {
      user: true,
      song: true,
    },
  });
}

export async function reorderQueuedOrders(orderedIds: string[]) {
  await Promise.all(
    orderedIds.map((id, index) =>
      prisma.order.updateMany({
        where: { id, status: "queued" },
        data: { queuePosition: index + 1 },
      }),
    ),
  );
}

export async function deleteOrderById(orderId: string) {
  return prisma.order.delete({
    where: { id: orderId },
  });
}

export async function normalizeQueuedOrderPositions() {
  const queuedOrders = await prisma.order.findMany({
    where: { status: "queued" },
    orderBy: [{ queuePosition: "asc" }, { createdAt: "asc" }],
    select: { id: true },
  });

  await Promise.all(
    queuedOrders.map((order, index) =>
      prisma.order.update({
        where: { id: order.id },
        data: { queuePosition: index + 1 },
      }),
    ),
  );
}
