import { ENV } from "../config/env";
import type { User, UserResponse } from "../types/user";

type UpdateUserPayload = Partial<
  Pick<User, "fullName" | "username" | "email" | "phone" | "isActive">
>;

export const userServices = {
  async getUsers(page: number, limit: number): Promise<UserResponse> {
    const response = await fetch(
      `${ENV.API_BASE_URL}/users?page=${page}&limit=${limit}`,
    );

    if (!response.ok) {
      throw new Error(
        `Failed to fetch users: ${response.status} ${response.statusText}`,
      );
    }

    return response.json();
  },

  async deleteUser(userId: number): Promise<void> {
    const response = await fetch(`${ENV.API_BASE_URL}/users/${userId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(
        `Failed to delete user: ${response.status} ${response.statusText}`,
      );
    }
  },

  async updateUser(userId: number, payload: UpdateUserPayload): Promise<User> {
    const response = await fetch(`${ENV.API_BASE_URL}/users/${userId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Failed to update user ${userId}`);
    }

    return response.json();
  },
};
