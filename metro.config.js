const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add support for additional file extensions
config.resolver.assetExts.push(
  // Video formats
  'mp4',
  'mov',
  'avi',
  // Image formats
  'webp',
  'heic',
  // Audio formats (if needed for UI sounds)
  'mp3',
  'wav'
);

// Enable symlinks (useful for development)
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

module.exports = config;