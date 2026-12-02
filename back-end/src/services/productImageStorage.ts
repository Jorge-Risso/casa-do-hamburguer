import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import path from "node:path";
import type { Express } from "express";

type StoredProductImage = {
  path: string;
  url: string;
};

const getStorage = () => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET ?? "product-images";

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Supabase Storage não configurado. Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return { supabase, bucket };
};

export const uploadProductImage = async (
  file: Express.Multer.File,
): Promise<StoredProductImage> => {
  const { supabase, bucket } = getStorage();
  const extension = path.extname(file.originalname).toLowerCase();
  const safeExtension = /^\.[a-z0-9]{1,10}$/.test(extension)
    ? extension
    : "";
  const objectPath = `products/${randomUUID()}${safeExtension}`;

  const { error } = await supabase.storage.from(bucket).upload(
    objectPath,
    file.buffer,
    {
      cacheControl: "31536000",
      contentType: file.mimetype,
      upsert: false,
    },
  );

  if (error) {
    throw new Error(`Falha ao enviar imagem ao Supabase Storage: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);

  return {
    path: objectPath,
    url: data.publicUrl,
  };
};

export const removeProductImage = async (objectPath: string): Promise<void> => {
  const { supabase, bucket } = getStorage();
  const { error } = await supabase.storage.from(bucket).remove([objectPath]);

  if (error) {
    throw new Error(`Falha ao remover imagem do Supabase Storage: ${error.message}`);
  }
};
