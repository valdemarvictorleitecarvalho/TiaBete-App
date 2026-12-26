import { supabase } from "@shared/services/supabase";

/** The part of an avatar URL that names the file in the bucket. */
const AVATAR_PATH = /\/storage\/v1\/object\/public\/avatars\/([^?#]+)/;

/**
 * Uploads the avatar under a new name, `<user id>-<timestamp>.<extension>`, and returns its public
 * URL. The new name keeps the replaced image from being served from cache. The storage policy
 * requires the name to start with the signed-in user's id.
 *
 * @throws when the upload fails.
 */
export const uploadImageForUser = async (userId: string, file: File) => {
  const fileExt = file.name.split('.').pop();
  const filePath = `${userId}-${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, { upsert: true });

  if (uploadError) throw uploadError;

  return supabase.storage.from('avatars').getPublicUrl(filePath).data.publicUrl;
};

/**
 * Deletes the file behind a replaced avatar URL. Other pictures (such as Google's) are left alone.
 * Never throws: the new avatar is already saved, so a leftover file is only logged.
 */
export const removeReplacedAvatar = async (userId: string, previousUrl: unknown) => {
  if (typeof previousUrl !== "string") return;

  const fileName = AVATAR_PATH.exec(previousUrl)?.[1];
  if (!fileName?.startsWith(userId)) return;

  try {
    const { error } = await supabase.storage.from('avatars').remove([fileName]);
    if (error) throw error;
  } catch (err) {
    console.error("Erro ao remover a foto anterior:", err);
  }
};
