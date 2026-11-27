import { ImageResponse } from "next/og"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export default function Image() { return new ImageResponse(<div style={{ display: "flex", width: "100%", height: "100%", background: "#f2ede4", color: "#1b1b19", padding: 80, alignItems: "center", fontSize: 90, fontWeight: "bold" }}>Projects<span style={{ color: "#a8442d" }}>.</span></div>, size) }
