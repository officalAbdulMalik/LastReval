export type Comment = {
  id: string;
  uid: string;
  displayName: string;
  text: string;
  /** Null for a just-posted comment until the server timestamp arrives. */
  createdAt: Date | null;
};
