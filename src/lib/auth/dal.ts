import { redirect } from "next/navigation";
import { getCurrentUser, type CurrentUser } from "./session";

/** For protected pages: returns the signed-in user or redirects to the login page. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
