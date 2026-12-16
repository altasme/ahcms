// Thin adapter: pins the webmail kit's generic mailHandler() to the admin user shape.
// Every route under ./routes imports from here, never from the package directly.
import { mailHandler as genericMailHandler, type MailHandlerArgs as GenericMailHandlerArgs } from "@altasme/webmail-kit";

export interface AdminMailUser {
  id: string;
  role: string; // "owner" or "staff"
  email: string;
  full_name: string;
}

export type MailHandlerArgs<P extends string = string> = GenericMailHandlerArgs<P, AdminMailUser>;

export function mailHandler<P extends string = string>(fn: (args: MailHandlerArgs<P>) => Promise<Response>) {
  return genericMailHandler<P, AdminMailUser>(fn);
}
