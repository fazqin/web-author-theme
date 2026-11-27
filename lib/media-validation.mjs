export function validMedia(key, file) {
  const allowed = key === "hero_video_url" 
    ? ["video/mp4", "video/webm"] 
    : key === "cv_url" 
      ? ["application/pdf"] 
      : ["image/jpeg", "image/png", "image/webp", "image/gif"]

  return allowed.includes(file.type) && file.size <= 20 * 1024 * 1024
}

export function ownedMediaPath(path) {
  return /^[a-z_]+\/[0-9a-f-]+\.(?:jpg|png|webp|gif|pdf|mp4|webm)$/.test(path)
}
