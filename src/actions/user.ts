"use server"

import { requireUserId } from "@/lib/auth/requireUserId";
import { db, adminAuth } from "@/lib/firebase/admin";
import { User } from "@/types/user";
import { revalidatePath } from "next/cache";

/**
 * Fetches the initial user data from the server.
 * 
 * @returns {Promise<{success: boolean, data?: User, error?: string}>} The result of the operation.
 */
export async function getInitialUser() {
  try {

    const validUserId = await requireUserId();

    const userRef = db.collection("users").doc(validUserId);

    const snap = await userRef.get();

    if (!snap.exists) throw new Error("User not found.");

    const data = snap.data();

    const user : User = {
      uid: data?.uid,
      email: data?.email,
      username: data?.username,
      role: data?.role,
      imageURL: data?.imageURL,
      createdAt: data?.createdAt?.toDate().toISOString()
    };
    
    return {
      success: true,
      data: user
    }

  } catch (err) {
    return {
      success: false,
      error: "An error occurred while loading the user. Reason: " + err,
    };
  }
}


/**
 * Updates the user's information in the database.
 * 
 * @param {User} user - The user object containing updated data.
 * @returns {Promise<{success: boolean, error?: string}>} The result of the update operation.
 */
export async function editUser(user: User) {
  try {

    const uid = await requireUserId();
    // Users can only edit their own profile.
    if (uid !== user.uid) {
      throw new Error("Not allowed to edit this account.");
    }

    const userRef = db.collection("users").doc(uid);

    const snap = await userRef.get();

    if (!snap.exists) {
      throw new Error("User not found.");
    }

    const { uid: _uid, createdAt, role, ...neededUser } = user;

    await userRef.update(neededUser)

    revalidatePath("/dashboard/account");
    return { success: true }

  } catch (err) {
    return {
      success: false,
      error: "An error occurred while updating the user. Reason: " + err,
    };
  }
}

/**
 * Deletes a user from both Authentication and Firestore.
 * 
 * @param {string} userId - The ID of the user to delete.
 * @returns {Promise<{success: boolean, error?: string}>} The result of the deletion operation.
 */
export async function deleteUser(userId: string) {
  try {

    const uid = await requireUserId();
    // Users can only delete their own account.
    if (uid !== userId) {
      throw new Error("Not allowed to delete this account.");
    }

    await adminAuth.deleteUser(userId);

    const userRef = db.collection("users").doc(userId);

    await userRef.delete();
    cookieStore.delete("userId");
    cookieStore.delete("session");

    revalidatePath("/dashboard/account");
    return { success: true }

  } catch (err) {
    return {
      success: false,
      error: "An error occurred while deleting the user. Reason: " + err,
    };
  }
}

