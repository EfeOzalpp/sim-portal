import { createRequire } from "module";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// eslint-plugin-react's "detect" setting breaks under ESLint 10, so pass React's version in directly.
const reactVersion = createRequire(import.meta.url)("react/package.json").version;

export default defineConfig([
	...nextVitals,
	...nextTs,
	globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
	{
		settings: { react: { version: reactVersion } },
		rules: {
			"react/no-unescaped-entities": "off",
		},
	},
	{
		files: ["**/*.{js,cjs,mjs}"],
		rules: {
			"@typescript-eslint/ban-ts-comment": "off",
			"@typescript-eslint/no-unused-vars": "off",
			"@typescript-eslint/no-require-imports": "off",
			"@typescript-eslint/no-explicit-any": "off",
		},
	},
]);
