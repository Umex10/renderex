import { cookies } from "next/headers";
import { requireUserId } from "@/lib/auth/requireUserId";
import { adminAuth } from "@/lib/firebase/admin";
import { AUTH_ERRORS } from "../../constants/authErrors";

jest.mock("next/headers", () => ({
  cookies: jest.fn(),
}));

jest.mock("@/lib/firebase/admin", () => ({
  adminAuth: { verifySessionCookie: jest.fn() },
}));

const withCookie = (value?: string) =>
  (cookies as jest.Mock).mockResolvedValue({
    get: jest.fn().mockReturnValue(value ? { value } : undefined),
  });

describe("requireUserId", () => {
  it("returns the uid from a valid session cookie", async () => {
    withCookie("signed-session");
    (adminAuth.verifySessionCookie as jest.Mock).mockResolvedValue({ uid: "user-123" });

    await expect(requireUserId()).resolves.toBe("user-123");
    expect(adminAuth.verifySessionCookie).toHaveBeenCalledWith("signed-session", true);
  });

  it("throws when there is no session cookie", async () => {
    withCookie(undefined);
    await expect(requireUserId()).rejects.toThrow(AUTH_ERRORS.NOT_AUTHENTICATED);
  });

  it("throws when the session cookie is forged or expired", async () => {
    withCookie("forged");
    (adminAuth.verifySessionCookie as jest.Mock).mockRejectedValue(new Error("bad signature"));
    await expect(requireUserId()).rejects.toThrow(AUTH_ERRORS.NOT_AUTHENTICATED);
  });
});
