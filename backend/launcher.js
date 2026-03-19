const path = require('path');
const { register } = require('ts-node');
const { register: registerPaths } = require('tsconfig-paths');
const tsConfig = require('./tsconfig.json');

// Register paths from tsconfig
registerPaths({
  baseUrl: tsConfig.compilerOptions.baseUrl || './',
  paths: tsConfig.compilerOptions.paths || {},
});

// Register ts-node
register({
  project: path.join(__dirname, 'tsconfig.json'),
  transpileOnly: true,
});

// Start the app
console.log('Starting NestJS Backend via Programmatic Launcher...');
require('./src/main.ts');
