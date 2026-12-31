// Plain JavaScript so scripts/ can use it as well as the app.
import { createHash } from "node:crypto";

/** Product photos live in "products" inside the root folder. */
const folder = () => `${process.env.CLOUDINARY_ROOT_FOLDER?.replace(/^\/+|\/+$/g, "") || "offscript"}/products`;

/** An error whose message is safe to show in the dashboard. */
export class ImageError extends Error {}

function config() {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !apiKey || !secret) {
    throw new ImageError(
      "Cloudinary isn't set up. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to your environment settings.",
    );
  }
  return { cloud, apiKey, secret };
}

/**
 * @param {string} action
 * @param {Record<string, string>} params
 * @param {Blob} [file]
 */
async function call(action, params, file) {
  const { apiKey, secret, cloud } = config();
  /** @type {Record<string, string>} */
  const signed = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) };
  const toSign = Object.keys(signed)
    .sort()
    .map((key) => `${key}=${signed[key]}`)
    .join("&");
  const body = new FormData();
  for (const [key, value] of Object.entries(signed)) body.set(key, value);
  body.set("api_key", apiKey);
  body.set("signature", createHash("sha1").update(toSign + secret).digest("hex"));
  if (file) body.set("file", file);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/${action}`, {
    method: "POST",
    body,
    signal: AbortSignal.timeout(30_000),
  }).catch((error) => {
    console.error(error);
    throw new ImageError("We couldn't reach Cloudinary. Try again.");
  });
  const result = await response.json().catch(() => null);
  if (response.ok && result) return result;
  console.error(`Cloudinary ${action} failed (${response.status}): ${result?.error?.message ?? "no message"}`);
  throw new ImageError(
    response.status === 400
      ? "Cloudinary couldn't read that image. Use a JPG, PNG or WebP file."
      : "Cloudinary refused the upload. Check the Cloudinary name, key and secret in your environment settings.",
  );
}

/**
 * Uploads an image, scaled down to 1600px at most.
 * @param {Blob} file
 * @param {string} name
 * @returns {Promise<{ src: string, width: number, height: number }>}
 */
export async function uploadImage(file, name) {
  const { secure_url, width, height } = await call(
    "upload",
    { public_id: `${folder()}/${name}`, allowed_formats: "jpg,png,webp", transformation: "c_limit,h_1600,w_1600" },
    file,
  );
  return { src: secure_url, width, height };
}

/**
 * Deletes product uploads. Other addresses, like files that ship with the site, are skipped.
 * @param {string[]} sources
 */
export async function deleteImages(sources) {
  const ids = sources.flatMap((src) => {
    const id = /^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/(?:v\d+\/)?(.+)\.\w+$/.exec(src)?.[1];
    // Addresses are URL-encoded, but Cloudinary wants the plain name.
    const name = id && decodeURIComponent(id);
    return name?.startsWith(`${folder()}/`) ? [name] : [];
  });
  await Promise.all([...new Set(ids)].map((id) => call("destroy", { public_id: id, invalidate: "true" })));
}
