// Metro, the React Native bundler, normally only sees files inside this folder.
// The game rules, word lists and translations live in the web app's `src/`,
// so we let Metro watch that folder too and resolve `@shared/*` to it
// (the alias itself comes from tsconfig.json `paths`).
const path = require('node:path')
const { getDefaultConfig } = require('expo/metro-config')

const projectRoot = __dirname
const sharedRoot = path.resolve(projectRoot, '../src')

const config = getDefaultConfig(projectRoot)

config.watchFolders = [sharedRoot]
// Shared game code is plain TypeScript with no package imports. If that ever
// changes, packages must still come from this app's node_modules.
config.resolver.nodeModulesPaths = [path.resolve(projectRoot, 'node_modules')]

module.exports = config
