const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const shared = path.resolve(__dirname, "../src");
const here = (file) => ({ type: "sourceFile", filePath: path.resolve(__dirname, file) });

/** The website's packages that have another one on a phone. */
const onPhone = (isDev) => ({
  "@phosphor-icons/react": here("src/ui/icons.ts"),
  "@phosphor-icons/react/ssr": here("src/ui/icons.ts"),
  // The other copies of this file expect a browser or a server.
  "react-dom/server": here(`node_modules/react-dom/cjs/react-dom-server-legacy.browser.${isDev ? "development" : "production"}.js`),
});

const config = getDefaultConfig(__dirname);
config.watchFolders = [shared];
config.resolver.resolveRequest = (context, name, platform) => {
  const own = onPhone(context.dev)[name];
  if (own) return own;
  if (name.startsWith("~/")) return context.resolveRequest(context, path.join(__dirname, "src", name.slice(2)), platform);
  if (name.startsWith("@/")) return context.resolveRequest(context, path.join(shared, name.slice(2)), platform);
  // Files shared with the website use this app's packages, so there is only one React.
  const isShared = context.originModulePath.startsWith(shared) && !name.startsWith(".");
  return context.resolveRequest(isShared ? { ...context, originModulePath: __filename } : context, name === "next-intl" ? "use-intl" : name, platform);
};

module.exports = config;
