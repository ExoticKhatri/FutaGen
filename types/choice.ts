/** One picked option (a framing, an art style, a ratio): its id and the name people see. */
export interface Choice<Id extends string = string> {
  id: Id;
  label: string;
}
