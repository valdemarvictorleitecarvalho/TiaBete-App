import type { RecordRange, Records } from "../@types";
import { generateSampleRecords } from "./sample-records";

/** Still answers with demonstration data: the user's own records are not read yet. */
export async function getRecords(range: RecordRange): Promise<Records> {
  return generateSampleRecords(range);
}
