import { writeFileSync } from "node:fs";
import { chromium } from "playwright";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#1C1915"/>
  <path d="M128 128h179.2c38.4 0 67.2 28.8 67.2 65.6v179.2c0 14.4-12.8 24-25.6 19.2-20.8-9.6-43.2-14.4-65.6-14.4H128V128Z" fill="#F4F0E6"/>
  <path d="M176 208h136M176 272h104" fill="none" stroke="#2F4A45" stroke-width="26" stroke-linecap="round"/>
</svg>`;

const html = `<!doctype html>
<html><body style="margin:0;background:#1C1915">
  <div id="icon" style="width:512px;height:512px">${svg}</div>
</body></html>`;

const browser = await chromium.launch({ args: ["--disable-web-security"] });
const page = await browser.newPage({
  viewport: { width: 512, height: 512 },
  deviceScaleFactor: 1,
});
await page.setContent(html, { waitUntil: "load" });
const el = page.locator("#icon");

for (const size of [192, 512, 180]) {
  const buf = await el.screenshot({
    type: "png",
    omitBackground: false,
    animations: "disabled",
  });
  // Resize via a second page canvas so we don't need extra image libs.
  const resized = await page.evaluate(
    async ({ pngB64, size: out }) => {
      const img = new Image();
      const loaded = new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });
      img.src = "data:image/png;base64," + pngB64;
      await loaded;
      const canvas = document.createElement("canvas");
      canvas.width = out;
      canvas.height = out;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, out, out);
      return canvas.toDataURL("image/png").split(",")[1];
    },
    { pngB64: buf.toString("base64"), size },
  );
  const name =
    size === 180 ? "apple-touch-icon.png" : `icon-${size}.png`;
  writeFileSync(new URL(`../public/${name}`, import.meta.url), Buffer.from(resized, "base64"));
  console.log("wrote", name);
}

await browser.close();
