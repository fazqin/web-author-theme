"use client"

import { useEffect, useRef, useState } from "react"

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": any
    }
  }
  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        "model-viewer": any
      }
    }
  }
}

export function HeroCat3D({ className }: { className?: string }) {
  const viewerRef = useRef<any>(null)
  const isInteracting = useRef(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    const viewer = viewerRef.current
    if (!viewer) return

    const handleLoad = () => {
      // Fallback otomatis ke animasi pertama jika nama Take 001 berbeda
      if (viewer.availableAnimations && viewer.availableAnimations.length > 0) {
        if (!viewer.availableAnimations.includes("Take 001")) {
          viewer.animationName = viewer.availableAnimations[0]
        }
      }
      if (typeof viewer.play === "function") {
        viewer.play()
      }
    }

    viewer.addEventListener("load", handleLoad)
    return () => {
      viewer.removeEventListener("load", handleLoad)
    }
  }, [mounted])

  // Interaksi kursor halus mengikuti pergerakan mouse di area Hero
  useEffect(() => {
    if (!mounted) return
    let rafId: number
    let currentTheta = 25
    let currentPhi = 78
    let targetTheta = 25
    let targetPhi = 78

    const handleMouseMove = (e: MouseEvent) => {
      if (isInteracting.current) return
      const nx = e.clientX / window.innerWidth - 0.5
      const ny = e.clientY / window.innerHeight - 0.5
      // Sudut orbit bergeser halus mengikuti kursor
      targetTheta = 25 + nx * 22
      targetPhi = Math.max(68, Math.min(88, 78 + ny * -10))
    }

    const loop = () => {
      if (!isInteracting.current && viewerRef.current) {
        currentTheta += (targetTheta - currentTheta) * 0.06
        currentPhi += (targetPhi - currentPhi) * 0.06
        if (
          Math.abs(targetTheta - currentTheta) > 0.01 ||
          Math.abs(targetPhi - currentPhi) > 0.01
        ) {
          viewerRef.current.cameraOrbit = `${currentTheta.toFixed(2)}deg ${currentPhi.toFixed(2)}deg 105%`
        }
      }
      rafId = requestAnimationFrame(loop)
    }

    window.addEventListener("mousemove", handleMouseMove, { passive: true })
    rafId = requestAnimationFrame(loop)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      cancelAnimationFrame(rafId)
    }
  }, [mounted])

  if (!mounted) {
    return <div className={`relative ${className || ""}`} />
  }

  return (
    <div
      className={`relative select-none ${className || ""}`}
      onPointerDown={() => {
        isInteracting.current = true
      }}
      onPointerUp={() => {
        isInteracting.current = false
      }}
      onPointerLeave={() => {
        isInteracting.current = false
      }}
    >
      <model-viewer
        ref={viewerRef}
        src="/models/cat.glb"
        alt="Kucing Hitam 3D Interaktif"
        autoplay
        animation-name="Take 001"
        camera-controls
        disable-zoom
        disable-pan
        interaction-prompt="none"
        camera-orbit="25deg 78deg 105%"
        shadow-intensity="0.85"
        shadow-softness="1"
        exposure="1.15"
        loading="eager"
        ar-status="not-presenting"
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "transparent",
          outline: "none",
        }}
        className="h-full w-full bg-transparent hover:cursor-grab active:cursor-grabbing"
      >
        <div slot="progress-bar" style={{ display: "none" }} />
        <div slot="ar-button" style={{ display: "none" }} />
      </model-viewer>
    </div>
  )
}
