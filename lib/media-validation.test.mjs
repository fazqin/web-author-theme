import assert from "node:assert/strict"
import { validMedia, ownedMediaPath } from "./media-validation.mjs"

assert.equal(validMedia("hero_video_url", { type: "video/mp4", size: 20 * 1024 * 1024 }), true)
assert.equal(validMedia("hero_video_url", { type: "video/webm", size: 1 }), true)
assert.equal(validMedia("hero_video_url", { type: "video/mp4", size: 20 * 1024 * 1024 + 1 }), false)
assert.equal(validMedia("hero_video_url", { type: "image/png", size: 1 }), false)
assert.equal(ownedMediaPath("site_settings/1234-abcd.mp4"), true)
assert.equal(ownedMediaPath("site_settings/1234-abcd.webm"), true)
assert.equal(ownedMediaPath("site_settings/../../secret.mp4"), false)
assert.equal(ownedMediaPath("site_settings/1234-abcd.svg"), false)
