import { readFileSync, writeFileSync } from 'fs';
import { dirname } from "path";
import { fileURLToPath } from "url";
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const pkg = require('./package.json');

export default {
  mode: 'production',
  entry: ['./src/index.js'],
  output: {
    filename: 'text-chunk-preview.user.js',
    path: dirname(fileURLToPath(import.meta.url)),
  },
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /(node_modules)/,
        use: {
          loader: 'swc-loader',
        },
      },
      {
        test: /\.scss$/i,
        use: [
          'style-loader',
          'css-loader',
          'sass-loader',
        ],
      },
    ],
  },
  plugins: [
    {
      apply: compiler => {
        compiler.hooks.afterEmit.tap('AddUserscriptHeader', () => {
          const header = readFileSync('./src/userscript-header.txt', 'utf8')
            .replace(/@version\s+.*$/m, `@version     ${pkg.version}`);

          const bundledScript = readFileSync('./text-chunk-preview.user.js', 'utf8');
          writeFileSync('./text-chunk-preview.user.js', `${header}\n${bundledScript}`);
        });
      },
    }
  ],
};
