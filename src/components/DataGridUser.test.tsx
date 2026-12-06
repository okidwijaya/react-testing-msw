import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { http, HttpResponse } from "msw";
import { server } from "../tests/mocks/server";
import DataGridUser from "./DataGridUser";

describe("DataGridUser", () => {
  it("should display users after fetching successfully", async () => {
    render(<DataGridUser />);

    const userName = await screen.findByText("John Doe");
    const email = screen.getByText("john.doe@example.com");

    expect(userName.isConnected).toBe(true);
    expect(email.isConnected).toBe(true);
  });

  it("should display API error when fetching fails", async () => {
    server.use(
      http.get("*/users", () => {
        return HttpResponse.json({ message: "Server error" }, { status: 500 });
      }),
    );

    render(<DataGridUser />);

    const errorMessage = await screen.findByText(/Failed to fetch users: 500/i);

    expect(errorMessage.isConnected).toBe(true);
  });

  it("should open user details dialog", async () => {
    const user = userEvent.setup();

    render(<DataGridUser />);

    await screen.findByText("John Doe");

    const actionButton = screen.getByRole("button", {
      name: "more",
    });

    await user.click(actionButton);

    await user.click(
      await screen.findByRole("menuitem", {
        name: "View Details",
      }),
    );

    const dialog = screen.getByRole("dialog");

    expect(dialog.isConnected).toBe(true);

    expect(screen.getByText("User Details").isConnected).toBe(true);
    expect(screen.getByText("Personal Information").isConnected).toBe(true);
    expect(within(dialog).getByText("john.doe@example.com").isConnected).toBe(
      true,
    );
  });

  it("should open delete confirmation dialog", async () => {
    const user = userEvent.setup();

    render(<DataGridUser />);

    await screen.findByText("John Doe");

    await user.click(
      screen.getByRole("button", {
        name: "more",
      }),
    );

    await user.click(
      await screen.findByRole("menuitem", {
        name: "Delete User",
      }),
    );

    const dialog = screen.getByRole("dialog", {
      name: "Delete User",
    });

    expect(dialog.isConnected).toBe(true);

    expect(screen.getByText("This action cannot be undone.").isConnected).toBe(
      true,
    );
  });

  it("should close delete dialog when cancel is clicked", async () => {
    const user = userEvent.setup();

    render(<DataGridUser />);

    await screen.findByText("John Doe");

    await user.click(
      screen.getByRole("button", {
        name: "more",
      }),
    );

    await user.click(
      await screen.findByRole("menuitem", {
        name: "Delete User",
      }),
    );

    const dialog = screen.getByRole("dialog", {
      name: "Delete User",
    });

    await user.click(
      within(dialog).getByRole("button", {
        name: "Cancel",
      }),
    );
    expect(
      screen.getByRole("gridcell", { name: "John Doe", hidden: true })
        .isConnected,
    ).toBe(true);
  });

  it("should delete user after confirmation", async () => {
    const user = userEvent.setup();

    render(<DataGridUser />);

    await screen.findByText("John Doe");

    await user.click(
      screen.getByRole("button", {
        name: "more",
      }),
    );

    await user.click(
      await screen.findByRole("menuitem", {
        name: "Delete User",
      }),
    );

    const dialog = screen.getByRole("dialog", {
      name: "Delete User",
    });

    await user.click(
      within(dialog).getByRole("button", {
        name: "Delete User",
      }),
    );

    const emptyMessage = await screen.findByText("No rows");

    expect(emptyMessage.isConnected).toBe(true);
  });

  it("should keep user when delete API fails", async () => {
    const user = userEvent.setup();

    server.use(
      http.delete("*/users/:id", () => {
        return HttpResponse.json({ message: "Delete failed" }, { status: 500 });
      }),
    );

    render(<DataGridUser />);

    await screen.findByText("John Doe");

    await user.click(
      screen.getByRole("button", {
        name: "more",
      }),
    );

    await user.click(
      await screen.findByRole("menuitem", {
        name: "Delete User",
      }),
    );

    const dialog = screen.getByRole("dialog", {
      name: "Delete User",
    });

    await user.click(
      within(dialog).getByRole("button", {
        name: "Delete User",
      }),
    );

    const errorMessage = await screen.findByText(/Failed to delete user: 500/i);

    expect(errorMessage.isConnected).toBe(true);
    const grid = screen.getByRole("grid", { hidden: true });
    expect(within(grid).getByText("John Doe").isConnected).toBe(true);
  });
});
