import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../tests/mocks/server";
import { userServices } from "./userServices";

describe("userService", () => {
  describe("getUsers", () => {
    it("should be fetch users successfully", async () => {
      const result = await userServices.getUsers(1, 10);

      expect(result.data).toHaveLength(1);
      expect(result.data[0].firstName).toBe("John");
      expect(result.meta.total).toBe(1);
    });

    it("should be handle API error", async () => {
      server.use(
        http.get("*/users", () => {
          return HttpResponse.json(
            { message: "failed to fetch users" },
            { status: 500 },
          );
        }),
      );

      await expect(userServices.getUsers(1, 10)).rejects.toThrowError();
    });
  });

  describe("deleteUser", () => {
    it("should delete user successfully", async () => {
      await expect(userServices.deleteUser(1)).resolves.toBeUndefined();
    });

    it("should handle delete API error", async () => {
      server.use(
        http.delete("*/users/:id", () => {
          return HttpResponse.json(
            { message: "User not found" },
            { status: 404 },
          );
        }),
      );

      await expect(userServices.deleteUser(999)).rejects.toThrow(
        "Failed to delete user: 404",
      );
    });
  });
});
