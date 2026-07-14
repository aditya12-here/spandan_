export interface Timestamps {
  createdAt: string;
  updatedAt: string;
}

export interface SoftDeletable {
  deletedAt: string | null;
}

export interface Auditable extends Timestamps {
  createdBy: string;
  updatedBy: string;
}
