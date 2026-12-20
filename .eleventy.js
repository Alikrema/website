module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ public: "/" });
  const inter = "node_modules/@fontsource-variable/inter";
  const arabic = "node_modules/@fontsource/ibm-plex-sans-arabic";
  eleventyConfig.addPassthroughCopy({
    [`${inter}/files/inter-latin-wght-normal.woff2`]: "fonts/inter.woff2",
    [`${inter}/files/inter-latin-wght-italic.woff2`]: "fonts/inter-italic.woff2",
    [`${inter}/LICENSE`]: "fonts/inter-license.txt",
    [`${arabic}/files/ibm-plex-sans-arabic-arabic-400-normal.woff2`]: "fonts/plex-arabic.woff2",
    [`${arabic}/LICENSE`]: "fonts/plex-arabic-license.txt",
  });

  return {
    dir: {
      input: "pages",
      output: "_site",
    },
  };
};
