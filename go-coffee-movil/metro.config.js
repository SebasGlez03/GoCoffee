const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Los tipos se importan del contrato del servicio (alias @contrato), igual que en el portal.
config.watchFolders = [path.resolve(__dirname, '../go-coffee/src')];

module.exports = config;
