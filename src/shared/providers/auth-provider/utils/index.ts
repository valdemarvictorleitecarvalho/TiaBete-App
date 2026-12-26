import { supabase } from "@shared/services/supabase";

/**
 * Uploads the avatar, overwriting the file of the same extension, and returns its public URL
 * with a timestamp so the replaced image is not served from cache. The storage policy requires
 * the file name to start with the signed-in user's id.
 *
 * @throws when the upload fails.
 */
export const uploadImageForUser = async (userId: string, file: File) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}.${fileExt}`;
    const filePath = fileName;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
    return `${data.publicUrl}?t=${Date.now()}`; 
};