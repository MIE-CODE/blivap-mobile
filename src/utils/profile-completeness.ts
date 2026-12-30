import { User } from "../../types/user";

export function hasRequiredProfileDetails(
  user: Pick<User, "phonenumber" | "dateOfBirth"> | null | undefined,
) {
  if (!user) return false;
  const phoneDigits = (user.phonenumber ?? "").replace(/\D/g, "");
  const dob = (user.dateOfBirth ?? "").trim();
  return phoneDigits.length >= 6 && dob.length > 0;
}
