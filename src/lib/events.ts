import type { ServiceId } from "./site";

/** Lets any link on the page open a specific service in the services index. */
export const SERVICE_EVENT = "biamont:select-service";

export function selectService(id: ServiceId) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ServiceId>(SERVICE_EVENT, { detail: id }));
}
