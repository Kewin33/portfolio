const techLabelMap: Record<string, string> = {
  next: "Next.js",
  nodejs: "Node.js",
  typescript: "TypeScript",
  javascript: "JavaScript",
  python: "Python",
  numpy: "NumPy",
  pytorch: "PyTorch",
  github: "GitHub",
  gitlab: "GitLab",
  angular: "Angular",
  esp32: "ESP32",
  espressif: "Espressif",
  csharp: "C#",
  c: "C",
  cplusplus: "C++",
  raspberrypi: "Raspberry Pi",
  googledrive: "Google Drive",
  colab: "Google Colab",
  googlecolab: "Google Colab",
  react: "React",
  java: "Java",
};

/** Tools with a logo are paths, all others are simply their name. */
export const isLogo = (skill: string) => skill.startsWith('/');

export function techLabel(src: string) {
  if (!isLogo(src)) return src;
  const baseName = src.split("/").pop()?.split(".")[0]?.toLowerCase() || "skill";
  return techLabelMap[baseName] || baseName.replace(/[-_]+/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

/** Black logos turn white in dark mode, coloured ones keep their colours. */
export const techTone = (src: string) => (/next|github|esp32/.test(src) ? 'dark:invert' : '');
