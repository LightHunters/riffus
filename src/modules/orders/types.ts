export type OrderStatus = "queued" | "playing" | "completed";

export type OrderDTO = {
  id: string;
  user: {
    id: string;
    name: string;
    membershipType: string;
    avatar: string;
    role: string;
  };
  song: {
    id: string;
    title: string;
    artist: string;
    coverImage: string;
    previewUrl?: string;
  };
  status: OrderStatus;
  queuePosition: number;
  createdAt: string;
  updatedAt: string;
};
