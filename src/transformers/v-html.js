const { findAndRemoveAttr } = require('../utils');

/**
 * 处理 v-html 指令
 */
function transformVHtml(t, path) {
  const htmlExpr = findAndRemoveAttr(t, path, 'v-html');
  if (htmlExpr) {
    path
      .get('openingElement')
      .pushContainer(
        'attributes',
        t.jSXAttribute(
          t.jSXIdentifier('domProps'),
          t.jSXExpressionContainer(t.objectExpression([t.objectProperty(t.identifier('innerHTML'), htmlExpr)])),
        ),
      );
  }
}

module.exports = transformVHtml;
