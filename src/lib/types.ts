export type SuggestedConnection = {
  memberId: string;
  relationship: string;
  confidence: number;
};

export type FamilyMember = {
  id: string;
  name: string;
  dateOfBirth?: string;
  placeOfBirth?: string;
};
