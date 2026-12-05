const wsBase =
  process.env.NEXT_PUBLIC_BASE_URL_WEB_SOCKET || "http://localhost:3333";

/** Push role change to the target user's open Socket.IO connection. */
export async function notifyUserRoleUpdated(userId: string, isAdmin: boolean) {
  try {
    await fetch(`${wsBase}/realtime/user-role`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, isAdmin }),
    });
  } catch (error) {
    console.error("Failed to notify user role update:", error);
  }
}
