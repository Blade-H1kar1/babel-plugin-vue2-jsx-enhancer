const { SYNC_RE } = require('../utils');

/**
 * 处理 xxx_sync 修饰符
 */
function transformPropSync(t, path) {
  const { node } = path;
  if (!t.isJSXIdentifier(node.name)) return;

  const match = node.name.name.match(SYNC_RE);
  if (!match) return;

  const propName = match[1];
  const value = t.isJSXExpressionContainer(node.value) ? node.value.expression : node.value;

  // 安全检查
  if (!t.isLVal(value) && !t.isMemberExpression(value)) {
    throw path.buildCodeFrameError(`"${node.name.name}" value must be a member expression to support assignment.`);
  }

  // 生成 attrs 和 on
  const attrsAttr = t.jSXAttribute(
    t.jSXIdentifier('attrs'),
    t.jSXExpressionContainer(t.objectExpression([t.objectProperty(t.stringLiteral(propName), value)]))
  );

  const param = path.scope.generateUidIdentifier('v');
  const onAttr = t.jSXAttribute(
    t.jSXIdentifier('on'),
    t.jSXExpressionContainer(
      t.objectExpression([
        t.objectProperty(
          t.stringLiteral(`update:${propName}`),
          t.arrowFunctionExpression([param], t.assignmentExpression('=', value, param))
        ),
      ])
    )
  );

  path.replaceWithMultiple([attrsAttr, onAttr]);
}

module.exports = transformPropSync;
