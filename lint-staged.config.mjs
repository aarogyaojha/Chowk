export default {
  "*.{js,cjs,mjs,ts,tsx,json,md,yml,yaml,css,html}": (files) => {
    const formatted = files.filter(
      (file) => file !== "docs/openapi.json" && !file.endsWith("/docs/openapi.json"),
    );
    return formatted.length === 0
      ? []
      : [`prettier --write ${formatted.map((file) => `"${file}"`).join(" ")}`];
  },
};
