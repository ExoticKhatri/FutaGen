export interface ProfilePhoto {
  id: string;
  url: string;
}

/** The words of a profile: who she is, without her pictures. */
export interface ProfileText {
  name: string;
  /** In years; demons are centuries old. */
  age: number;
  home: string;
  bio: string;
  interests: readonly string[];
}

/** One demon in the feed. */
export interface DatingProfile extends ProfileText {
  id: string;
  /** The first is her main profile picture. */
  photos: readonly ProfilePhoto[];
}

export interface ProfilesResult {
  profiles: DatingProfile[];
  error: string | null;
}
