/**
 * Facts about this plugin, taken from its `package.json` at build time: the
 * bundler inlines only the fields imported here.
 */
import { repository, version } from "../package.json";

/** The version of the plugin that is running. */
export const PLUGIN_VERSION: string = version;

/** `https://github.com/<owner>/<repo>`, from the `repository` field. */
export const REPOSITORY_URL: string = repository.url.replace(/^git\+/, "").replace(/\.git$/, "");
