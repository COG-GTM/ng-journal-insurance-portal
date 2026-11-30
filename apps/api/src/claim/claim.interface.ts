export interface Claim {
  id: string;
  claimNumber: string;
  damageType: DamageType;
  status: ClaimStatus;
  contract: string;
  description: string;
  date: Date;
}

export enum DamageType {
  Collision = 'Collision',
  Explosion = 'Explosion',
  Fire = 'Fire',
  Theft = 'Theft',
  Vandalism = 'Vandalism',
}

export enum ClaimStatus {
  Open = 'Open',
  InReview = 'In Review',
  Approved = 'Approved',
  Rejected = 'Rejected',
}
