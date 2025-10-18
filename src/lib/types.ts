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
  position: { x: number; y: number };
};

export type Relationship = {
  id: string;
  source: string;
  target: string;
  type: string;
};
