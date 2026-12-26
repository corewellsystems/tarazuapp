import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts", "mobile/**"] },
  ...nextVitals,
  ...nextTypescript,
  {
    files: ["src/components/site/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        { paths: [{ name: "next/link", message: "Use a plain <a> between public pages, so a page where people write never keeps the visit counters of the page before." }] },
      ],
    },
  },
];

export default config;
