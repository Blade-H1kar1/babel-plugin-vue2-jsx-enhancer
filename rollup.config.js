const commonjs = require('@rollup/plugin-commonjs');
const resolve = require('@rollup/plugin-node-resolve');
const terser = require('@rollup/plugin-terser');

module.exports = {
  input: 'src/index.js',
  output: {
    file: 'lib/index.js',
    format: 'cjs',
    exports: 'auto', // 自动检测导出模式
  },
  plugins: [
    resolve(), // 解析 node_modules
    commonjs(), // 将 CommonJS 转换为 ES6
    terser(), // 压缩代码
  ],
};
