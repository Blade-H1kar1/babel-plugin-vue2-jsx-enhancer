const pluginTester = require('babel-plugin-tester').default;
const myPlugin = require('../src');
const path = require('path');

pluginTester({
  plugin: myPlugin,
  pluginName: 'babel-plugin-vue2-jsx-enhancer',
  fixtures: path.join(__dirname, 'fixtures'), // 指向测试用例文件夹
  // 如果需要对比生成的代码和 output.js 严格一致，设为 true
  // 如果只是想看生成结果并确认为快照，设为 false (推荐)
  snapshot: true,
});
