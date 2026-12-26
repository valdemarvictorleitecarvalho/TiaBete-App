import type { SupportContact } from "../@types";
import { buildEmergencyUrl } from "../domain/emergency-message";

export function notifyContact(contact: SupportContact) {
  globalThis.open(buildEmergencyUrl(contact), "_blank");
}
