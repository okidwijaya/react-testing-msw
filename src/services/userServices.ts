import { ENV } from "../config/env";
import type { UserResponse } from "../types/user";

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
};
