import { asRecord, pickString } from "./api-lists";
import type { Donor } from "../../types/donor";

export type DonorDetail = Donor & {
  location: string;
  donations: number;
  completedBookings: number;
  cooldownEndsAt: string | null;
  isInDonationCooldown: boolean;
  isPermanentDonationBlock: boolean;
  screeningQuestions: { id: string; text: string; answer: string }[];
};

function unwrap(body: unknown) {
  const root = asRecord(body);
  return asRecord(root?.data) ?? root;
}

export function parseDonorDetail(body: unknown): DonorDetail | null {
  const row = unwrap(body);
  if (!row) return null;
  const id = pickString(row.id ?? row.userId ?? row.donorId);
  const bloodType = pickString(row.bloodType);
  if (!id || !bloodType) return null;
  const area = asRecord(row.areaLocation) ?? {};
  const ratings = asRecord(row.ratings);
  const reliability = asRecord(row.reliability);
  const screening = asRecord(row.screening ?? row.screeningProfile);
  const questions = Array.isArray(screening?.questions)
    ? screening.questions.flatMap((item, index) => {
        const q = asRecord(item);
        if (!q) return [];
        return [
          {
            id: pickString(q.id) ?? pickString(q.questionId) ?? String(index),
            text:
              pickString(q.text) ??
              pickString(q.question) ??
              pickString(q.id) ??
              pickString(q.questionId) ??
              "Question",
            answer: pickString(q.answer) ?? "—",
          },
        ];
      })
    : [];

  return {
    id,
    userId: pickString(row.userId) ?? id,
    bloodType: bloodType as Donor["bloodType"],
    donationType: (pickString(row.donationType) ?? "whole_blood") as Donor["donationType"],
    activeDonationTypes: Array.isArray(row.activeDonationTypes)
      ? (row.activeDonationTypes as Donor["activeDonationTypes"])
      : [],
    eligibilityStatus: (pickString(row.eligibilityStatus) ??
      "pending") as Donor["eligibilityStatus"],
    isActiveDonor: row.isActiveDonor === true,
    lastDonationAt: pickString(row.lastDonationAt) ?? "",
    expenseCoverage:
      row.expenseCoverage === "requested" || row.expenseCoverage === "self"
        ? row.expenseCoverage
        : undefined,
    averageRating: Number(ratings?.averageRating ?? row.averageRating ?? 0),
    ratingCount: Number(ratings?.ratingCount ?? row.ratingCount ?? 0),
    profileImage: pickString(row.profileImage ?? row.profileImageUrl) ?? "",
    areaLocation: {
      _id: pickString(area._id) ?? "",
      area: pickString(area.area) ?? "",
      city: pickString(area.city) ?? "",
      country: pickString(area.country) ?? "",
      state: pickString(area.state) ?? "",
      createdAt: "",
      updatedAt: "",
    },
    reliability: {
      _id: pickString(reliability?._id) ?? "",
      cancelledByDonor: Number(reliability?.cancelledByDonor ?? 0),
      completedBookings: Number(
        reliability?.completedBookings ?? row.completedBookings ?? 0,
      ),
      noShows: Number(reliability?.noShows ?? 0),
      score: Number(reliability?.score ?? row.reliabilityScore ?? 0),
      createdAt: "",
      updatedAt: "",
    },
    createdAt: pickString(row.createdAt) ?? "",
    updatedAt: pickString(row.updatedAt) ?? "",
    location: [pickString(area.city), pickString(area.state)]
      .filter(Boolean)
      .join(", "),
    donations: Number(row.successfulDonationCount ?? row.donations ?? 0),
    completedBookings: Number(
      row.completedBookings ?? reliability?.completedBookings ?? 0,
    ),
    cooldownEndsAt: pickString(row.cooldownEndsAt),
    isInDonationCooldown: row.isInDonationCooldown === true,
    isPermanentDonationBlock: row.isPermanentDonationBlock === true,
    screeningQuestions: questions,
  };
}

export function donorIsCoolingDown(donor: DonorDetail) {
  if (donor.isPermanentDonationBlock || donor.isInDonationCooldown) return true;
  if (!donor.cooldownEndsAt) return false;
  return new Date(donor.cooldownEndsAt).getTime() > Date.now();
}
