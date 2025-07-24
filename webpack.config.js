import { readFileSync, writeFileSync } from 'fs';
import { dirname } from "path";
import { fileURLToPath } from "url";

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
          const header = readFileSync('./userscript-header.js', 'utf8');
          const bundledScript = readFileSync('./text-chunk-preview.user.js', 'utf8');
          writeFileSync('./text-chunk-preview.user.js', `${header}\n${bundledScript}`);
        });
      },
    }
  ],
};
