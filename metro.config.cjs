const { getDefaultConfig } = require('expo/metro-config');
const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(__dirname, '..');

const config = getDefaultConfig(projectRoot);

const watchFolders = [
  path.resolve(workspaceRoot, 'form0-react-native'),
  path.resolve(workspaceRoot, 'form0-core'),
].filter((folder) => fs.existsSync(folder));

if (watchFolders.length > 0) {
  config.watchFolders = watchFolders;

  // Keep linked sibling packages on the app's React and React Native instances.
  // Standalone projects retain Expo's default resolver configuration.
  config.resolver = {
    ...config.resolver,
    extraNodeModules: {
      react: path.resolve(projectRoot, 'node_modules/react'),
      'react-native': path.resolve(projectRoot, 'node_modules/react-native'),
    },
    nodeModulesPaths: [path.resolve(projectRoot, 'node_modules')],
    // Linked sibling repositories carry their own development copies of React and React Native in
    // their node_modules; block them so every import resolves through the app's single copy.
    blockList: watchFolders.map(
      (folder) => new RegExp(`^${path.join(folder, 'node_modules').replace(/[/\\.]/g, '\\$&')}/.*`)
    ),
  };
}

module.exports = config;
