import { toUserDTO } from "@/modules/users/mappers";
import { UserDTO } from "@/modules/users/types";
import prismaClient from '@/lib/prisma'
// Create demo user with owner role
export async function getOrCreateDemoUser(role: "customer" | "owner" = "customer"): Promise<UserDTO> {
  const name = role === "owner" ? "Cafe Owner" : "Guest";
  const fallbackUser: UserDTO = {
    id: role === "owner" ? "demo-owner" : "demo-customer",
    name,
    membershipType: role === "owner" ? "Gold" : "Guest",
    avatar:
      role === "owner"
        ? "https://i.pravatar.cc/120?img=12"
        : "https://i.pravatar.cc/120?img=5",
    role,
  };

  try {
    const existing = await prismaClient.user.findFirst({
      where: {
        name,
        role
      },
    });
    if (existing) {
      return toUserDTO(existing);
    }

    const created = await prismaClient.user.create({
      data: {
        name,
        membershipType: role === "owner" ? "Gold" : "Guest",
        avatar: fallbackUser.avatar,
        role,
      }
    })

    return toUserDTO(created);
  } catch {
    return fallbackUser;
  }
}
