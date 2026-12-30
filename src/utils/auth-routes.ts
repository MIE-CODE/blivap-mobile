import { User } from "../../types/user";
import { hasRequiredProfileDetails } from "./profile-completeness";

export function getPostAuthRoute(user: User) {
  if (!user.emailVerified) return "/verify-otp";
  if (!hasRequiredProfileDetails(user)) return "/complete-profile";
  if (!user.profileImage) return "/avatar";
  return "/home";
}

export const AUTH_ONBOARDING_SCREENS = new Set([
  "verify-otp",
  "complete-profile",
  "avatar",
]);

export const AUTH_ENTRY_SCREENS = new Set([
  "login",
  "register",
  "forgot-password",
  "password-reset-code",
  "set-new-password",
  "success",
]);
