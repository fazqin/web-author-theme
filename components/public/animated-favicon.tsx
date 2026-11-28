"use client"

import { useEffect } from "react"

export function AnimatedFavicon() {
  useEffect(() => {
    const video = document.createElement("video")
    video.src = "/vidicon.mp4"
    video.muted = true
    video.loop = true
    video.playsInline = true
    video.disablePictureInPicture = true
    video.crossOrigin = "anonymous"

    const canvas = document.createElement("canvas")
    canvas.width = 32
    canvas.height = 32
    const ctx = canvas.getContext("2d")

    const link = document.createElement("link")
    link.rel = "icon"
    link.type = "image/png"
    link.setAttribute("data-dynamic-favicon", "true")
    document.head.appendChild(link)

    const intervalId = window.setInterval(() => {
      if (!document.hidden && video.readyState >= 2 && ctx) {
        ctx.clearRect(0, 0, 32, 32)
        ctx.drawImage(video, 0, 0, 32, 32)
        link.href = canvas.toDataURL("image/png")
      }
    }, 100)

    video.play().catch(() => {})

    return () => {
      window.clearInterval(intervalId)
      video.pause()
      video.src = ""
      if (link.parentNode) {
        link.parentNode.removeChild(link)
      }
    }
  }, [])

  return null
}

export default AnimatedFavicon
