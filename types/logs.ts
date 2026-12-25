/** A single entry in the Logs tab's activity feed. */
export interface LogEntry {
  id: string;
  message: string;
  level: "info" | "error";
  timestamp: number;
  /** The exact prompt in play when this entry was logged — only set on a
   *  generation failure, so the user can copy it and retry elsewhere. */
  prompt?: string;
  /** Set on a seed entry: the seed that became current at this moment, so it can be restored later. */
  seed?: string;
}
