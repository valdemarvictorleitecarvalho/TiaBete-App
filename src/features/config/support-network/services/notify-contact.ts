import type { SupportContact } from "../@types";
import { buildEmergencyUrl } from "../domain/emergency-message";

/** Opens WhatsApp in a new tab with the message filled in. The user still has to send it. */
export function notifyContact(contact: SupportContact) {
  globalThis.open(buildEmergencyUrl(contact), "_blank");
}
