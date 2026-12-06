import type { GridActionsColDef, GridRowParams } from "@mui/x-data-grid";
import type React from "react";
import { describe, expect, it, vi } from "vitest";
import type { User } from "../types/user";
import { getUserColumns } from "./UserColumns";

const mockUser: User = {
  id: 1,
  firstName: "John",
  lastName: "Doe",
  fullName: "John Doe",
  username: "johndoe",
  email: "john.doe@example.com",
  phone: "083123456789",
  isActive: true,
  createdAt: "2023-01-01T00:00:00Z",
} as User;

describe("getUserColumns", () => {
  const callbacks = {
    onView: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
    onToggleStatus: vi.fn(),
  };
  it("it should be return all columns", () => {
    const columns = getUserColumns(callbacks);

    const fields = columns.map((col) => col.field);

    expect(fields).toEqual([
      "id",
      "fullName",
      "username",
      "email",
      "phone",
      "isActive",
      "actions",
    ]);
  });

  it("it should configure column headers correctly", () => {
    const columns = getUserColumns(callbacks);
    expect(columns.find((col) => col.field === "fullName")?.headerName).toBe(
      "Full Name",
    );
    expect(columns.find((col) => col.field === "email")?.headerName).toBe(
      "Email",
    );
  });

  it("should configure status as boolean column", () => {
    const columns = getUserColumns(callbacks);
    const isActiveColumn = columns.find((col) => col.field === "isActive");
    expect(isActiveColumn?.type).toBe("boolean");
  });

  it("should provide view and delete action buttons", () => {
    const columns = getUserColumns(callbacks);
    const activeColumn = columns.find((col) => col.field === "actions");

    const actionsColumn = columns.find((col) => col.field === "actions") as
      | GridActionsColDef<User>
      | undefined;

    expect(activeColumn?.field).toBe("actions");
    expect(activeColumn?.type).toBe("actions");
    expect(actionsColumn?.getActions).toBeDefined();
    // expect(activeColumn?.getActions).toBeDefined();

    if (!activeColumn || activeColumn.type !== "actions") {
      throw new Error("Actions column not found or has incorrect type");
    }

    const actions = (activeColumn as GridActionsColDef<User>).getActions({
      row: mockUser,
    } as GridRowParams<User>);

    expect(actions).toHaveLength(2);
    expect(actions[0].props.label).toBe("View Details");
    expect(actions[1].props.label).toBe("Delete User");
  });

  it("should call onview with selected user", () => {
    const columns = getUserColumns(callbacks);
    const actionColumn = columns.find((column) => column.field === "actions");

    if (!actionColumn || actionColumn.type !== "actions") {
      throw new Error("Actions column not found or has incorrect type");
    }

    const actions = (actionColumn as GridActionsColDef<User>).getActions({
      row: mockUser,
    } as GridRowParams<User>);

    actions[0].props.onClick?.({} as React.MouseEvent<HTMLButtonElement>);

    expect(callbacks.onView).toHaveBeenCalledWith(mockUser);
  });

  it("should call onDelete with selected user", () => {
    const columns = getUserColumns(callbacks);
    const actionColumn = columns.find((column) => column.field === "actions");

    if (!actionColumn || actionColumn.type !== "actions") {
      throw new Error("Actions column not found or has incorrect type");
    }

    const actions = (actionColumn as GridActionsColDef<User>).getActions({
      row: mockUser,
    } as GridRowParams<User>);

    actions[1].props.onClick?.({} as React.MouseEvent<HTMLButtonElement>);

    expect(callbacks.onDelete).toHaveBeenCalledWith(mockUser);
  });
});
