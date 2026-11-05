export type AuthUser = {
  uid: string;
  displayName: string;
  email: string;
  initials: string;
  /** RFC 2822 date string from Firebase Auth metadata. */
  joinedAt: string;
};

export type AuthState =
  | { status: "loading" | "signed-out" | "unavailable"; user: null }
  | { status: "signed-in"; user: AuthUser };
