/** Client-side device fingerprint (best-effort deterrent, not cryptographic ID). */

function canvasFingerprint(): string {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 240;
    canvas.height = 60;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "no-canvas";
    ctx.textBaseline = "top";
    ctx.font = "14px 'Arial'";
    ctx.fillStyle = "#f60";
    ctx.fillRect(0, 0, 120, 40);
    ctx.fillStyle = "#069";
    ctx.fillText("WGA-指纹-🦆", 2, 8);
    ctx.strokeStyle = "#ff0";
    ctx.beginPath();
    ctx.arc(50, 20, 18, 0, Math.PI * 2);
    ctx.stroke();
    return canvas.toDataURL().slice(-64);
  } catch {
    return "canvas-err";
  }
}

function webglFingerprint(): string {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl") ||
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);
    if (!gl) return "no-webgl";
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const vendor = dbg
      ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL)
      : gl.getParameter(gl.VENDOR);
    const renderer = dbg
      ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)
      : gl.getParameter(gl.RENDERER);
    return `${vendor}|${renderer}`;
  } catch {
    return "webgl-err";
  }
}

export function collectDeviceFingerprint(): string {
  if (typeof window === "undefined") return "ssr";
  const parts = [
    navigator.userAgent,
    navigator.language,
    String(screen.width),
    String(screen.height),
    String(screen.colorDepth),
    String(window.devicePixelRatio || 1),
    Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    canvasFingerprint(),
    webglFingerprint(),
  ];
  return parts.join("||");
}

export function detectDeviceType(): "phone" | "pc" {
  if (typeof window === "undefined") return "pc";
  const ua = navigator.userAgent || "";
  if (/Mobi|Android|iPhone|iPod|iPad|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
    return "phone";
  }
  if (navigator.maxTouchPoints > 1 && screen.width < 900) return "phone";
  return "pc";
}
