import { cookies } from "next/headers";
import { AUTH_ERRORS } from "../../../constants/authErrors";
import { adminAuth } from "@/lib/firebase/admin";

/**
 * Returns the id of the signed-in user.
 *
 * The id comes from the signed Firebase session cookie, verified with the Admin SDK,
 * so a visitor cannot pretend to be someone else by setting a cookie by hand.
 *
 * @throws {Error} If there is no valid session.
 */
export async function requireUserId() {
  const cookieStore = await cookies();
  const session = cookieStore.get("session")?.value;

  if (!session) {
    throw new Error(AUTH_ERRORS.NOT_AUTHENTICATED);
  }

  try {
    const decoded = await adminAuth.verifySessionCookie(session, true);
    return decoded.uid;
  } catch {
    throw new Error(AUTH_ERRORS.NOT_AUTHENTICATED);
  }
}
