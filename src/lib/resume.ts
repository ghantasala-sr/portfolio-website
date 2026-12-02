import { existsSync } from "node:fs";
import path from "node:path";
import { profile } from "@/content/profile";

/**
 * The downloadable résumé.
 *
 * TODO(rithik): drop the PDF at public/resume.pdf. Until that file exists,
 * every résumé button falls back to a prefilled email asking for it, so there
 * is never a link on the site that 404s. Nothing else needs to change: the
 * check below runs at build time and the buttons switch to a download on the
 * next deploy.
 */
export const RESUME_FILE = "/resume.pdf";

export interface ResumeLink {
  href: string;
  /** True when the PDF is published and the link downloads it. */
  download: boolean;
  label: string;
}

export function resumeLink(): ResumeLink {
  const published = existsSync(path.join(process.cwd(), "public", RESUME_FILE));
  return published
    ? { href: RESUME_FILE, download: true, label: "Download résumé (PDF)" }
    : { href: profile.resumeOnRequest.href, download: false, label: "Request résumé" };
}
