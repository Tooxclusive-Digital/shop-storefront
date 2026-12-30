import { headers } from "next/headers";

/**
 * The shop inside the customiser. The admin opens it in a frame with
 * ?preview_token=…&edit=1: the parts of the page can be picked, and what a
 * shopper would meet on top of it (the chat, pop-ups, the preview notice)
 * stays away. It works only with a preview the API accepts.
 *
 * The token stays in the frame's address rather than in a cookie: browsers
 * hold back cookies for a shop on its own domain inside the admin.
 */
export const EDIT_PARAM = "edit";
export const EDIT_HEADER = "x-edit-mode";

export async function isEditMode(config: {
  meta?: { preview?: boolean };
}): Promise<boolean> {
  if (!config.meta?.preview) return false;
  return (await headers()).has(EDIT_HEADER);
}
