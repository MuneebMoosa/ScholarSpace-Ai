import { afterEach, describe, expect, it, vi } from "vitest";

import { AUTH_ENDPOINTS, logInStudent, signUpAdmin } from "./authApi.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("auth API service", () => {
  it("posts to the centralized student login endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ message: "Signed in successfully." }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await logInStudent({
      email: "student@example.com",
      password: "ExamplePass1!",
    });

    expect(response.message).toBe("Signed in successfully.");
    expect(fetchMock.mock.calls[0][0]).toContain(AUTH_ENDPOINTS.studentLogin);
    expect(fetchMock.mock.calls[0][1].method).toBe("POST");
  });

  it("posts admin signup details to the centralized endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ message: "Admin account created successfully." }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await signUpAdmin({
      name: "Administrator",
      email: "admin@example.com",
      username: "admin.ktu",
      password: "ExamplePass1!",
    });

    expect(response.message).toBe("Admin account created successfully.");
    expect(fetchMock.mock.calls[0][0]).toContain(AUTH_ENDPOINTS.adminSignup);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({
      name: "Administrator",
      email: "admin@example.com",
      username: "admin.ktu",
    });
  });

  it("reports a missing backend endpoint instead of faking success", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ detail: "Not Found" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      logInStudent({ email: "student@example.com", password: "ExamplePass1!" }),
    ).rejects.toThrow(/not available yet/i);
  });

  it("reports network failures clearly", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    await expect(
      logInStudent({ email: "student@example.com", password: "ExamplePass1!" }),
    ).rejects.toThrow(/unable to reach/i);
  });
});
