import { http, HttpResponse } from "msw";

export const handlers = [
  http.get("*/users", () => {
    return HttpResponse.json({
      data: [
        {
          id: 1,
          firstName: "John",
          lastName: "Doe",
          fullName: "John Doe",
          username: "johndoe",
          email: "john.doe@example.com",
          phone: "083123456789",
          isActive: true,
          createdAt: "2023-01-01T00:00:00Z",
        },
      ],
      meta: {
        total: 1,
      },
    });
  }),

  http.delete("*/users/:id", () => {
    return new HttpResponse(null, { status: 204 });
  }),
];
