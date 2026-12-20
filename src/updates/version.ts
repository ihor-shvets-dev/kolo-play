/**
 * Which release is running. The version comes from package.json and goes up
 * with each notable release; the commit pins the exact build.
 */
export const APP_VERSION = import.meta.env.APP_VERSION
export const APP_COMMIT = import.meta.env.APP_COMMIT
export const APP_BUILT_AT = new Date(import.meta.env.APP_BUILT_AT)
