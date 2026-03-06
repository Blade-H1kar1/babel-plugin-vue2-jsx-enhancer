const { findAndRemoveAttr, hasAndRemoveAttr } = require('../utils');

// 跳过空白 JSXText，向前找最近的 JSXExpressionContainer 或 JSXElement 兄弟
function getPrevSiblingIgnoringWhitespace(path) {
  let prev = path.getPrevSibling();
  while (prev && prev.node) {
    if (prev.isJSXExpressionContainer() || prev.isJSXElement()) return prev;
    if (prev.isJSXText() && prev.node.value.trim() === '') {
      prev = prev.getPrevSibling();
      continue;
    }
    return null;
  }
  return null;
}

// 在三元链末尾追加 else-if: a ? A : null → a ? A : b ? B : null
function appendElseIf(t, expr, condition, node) {
  if (t.isNullLiteral(expr.alternate)) {
    expr.alternate = t.conditionalExpression(condition, node, t.nullLiteral());
    return;
  }
  if (t.isConditionalExpression(expr.alternate)) {
    appendElseIf(t, expr.alternate, condition, node);
  }
}

// 在三元链末尾追加 else: a ? A : null → a ? A : B
function appendElse(t, expr, node) {
  if (t.isNullLiteral(expr.alternate)) {
    expr.alternate = node;
    return;
  }
  if (t.isConditionalExpression(expr.alternate)) {
    appendElse(t, expr.alternate, node);
  }
}

// 若 JSXElement 上没有显式 key，自动注入 key={keyExpr}
// node 可能是 JSXElement 或 v-if 产生的 ConditionalExpression
function injectKeyIfMissing(t, node, keyExpr) {
  const jsxNode = t.isConditionalExpression(node) ? node.consequent : node;
  if (!t.isJSXElement(jsxNode)) return;

  const attrs = jsxNode.openingElement.attributes;
  const hasKey = attrs.some(
    (attr) => t.isJSXAttribute(attr) && t.isJSXIdentifier(attr.name) && attr.name.name === 'key'
  );

  if (!hasKey) {
    attrs.unshift(t.jSXAttribute(t.jSXIdentifier('key'), t.jSXExpressionContainer(keyExpr)));
  }
}

function buildVForLogic(t, scope, vForValue, currentNode) {
  let list = vForValue;
  let userParams = [];

  if (t.isBinaryExpression(vForValue, { operator: 'in' })) {
    list = vForValue.right;
    const left = vForValue.left;

    if (t.isIdentifier(left)) userParams = [left];
    else if (t.isSequenceExpression(left)) userParams = left.expressions;
    else if (t.isParenthesizedExpression(left)) {
      if (t.isSequenceExpression(left.expression)) userParams = left.expression.expressions;
      else if (t.isIdentifier(left.expression)) userParams = [left.expression];
    }
  }

  const iterParam = scope.generateUidIdentifier('iter');
  const indexParam = scope.generateUidIdentifier('idx');

  // Array.isArray(list) ? list : Object.keys(list)
  const isArrayCheck = t.callExpression(t.memberExpression(t.identifier('Array'), t.identifier('isArray')), [
    t.cloneNode(list),
  ]);

  const smartList = t.conditionalExpression(
    isArrayCheck,
    t.cloneNode(list),
    t.callExpression(t.memberExpression(t.identifier('Object'), t.identifier('keys')), [t.cloneNode(list)])
  );

  const declarations = [];
  if (userParams[0]) {
    const valInit = t.conditionalExpression(
      t.cloneNode(isArrayCheck),
      iterParam,
      t.memberExpression(t.cloneNode(list), iterParam, true)
    );
    declarations.push(t.variableDeclaration('const', [t.variableDeclarator(userParams[0], valInit)]));
  }
  if (userParams[1]) {
    const keyInit = t.conditionalExpression(t.cloneNode(isArrayCheck), indexParam, iterParam);
    declarations.push(t.variableDeclaration('const', [t.variableDeclarator(userParams[1], keyInit)]));
  }

  injectKeyIfMissing(t, currentNode, t.cloneNode(indexParam));

  const bodyStatements = [...declarations];
  if (t.isExpression(currentNode)) {
    bodyStatements.push(t.returnStatement(currentNode));
  } else {
    bodyStatements.push(currentNode);
  }

  const mapCallback = t.arrowFunctionExpression([iterParam, indexParam], t.blockStatement(bodyStatements));

  return t.callExpression(t.memberExpression(smartList, t.identifier('map')), [mapCallback]);
}

// enter 阶段：处理 v-if / v-for，返回转换后节点；无变化返回 null
function transformStructuralDirectives(t, path) {
  const vIfValue = findAndRemoveAttr(t, path, 'v-if');
  const vForValue = findAndRemoveAttr(t, path, 'v-for');

  if (!vIfValue && !vForValue) return null;

  let currentNode = path.node;

  if (vIfValue) {
    currentNode = t.conditionalExpression(vIfValue, currentNode, t.nullLiteral());
  }

  if (vForValue) {
    currentNode = buildVForLogic(t, path.scope, vForValue, currentNode);
  }

  return currentNode;
}

// exit 阶段：处理 v-else-if / v-else（子树已完成转换，直接嫁接到前驱链）
function transformElseDirectives(t, path) {
  const vElseIfValue = findAndRemoveAttr(t, path, 'v-else-if');
  if (vElseIfValue) {
    const prevPath = getPrevSiblingIgnoringWhitespace(path);
    if (!prevPath || !prevPath.isJSXExpressionContainer() || !t.isConditionalExpression(prevPath.node.expression)) {
      throw path.buildCodeFrameError('v-else-if 必须紧跟在 v-if 或 v-else-if 元素之后');
    }
    appendElseIf(t, prevPath.node.expression, vElseIfValue, path.node);
    path.remove();
    return;
  }

  const hasVElse = hasAndRemoveAttr(t, path, 'v-else');
  if (hasVElse) {
    const prevPath = getPrevSiblingIgnoringWhitespace(path);
    if (!prevPath || !prevPath.isJSXExpressionContainer() || !t.isConditionalExpression(prevPath.node.expression)) {
      throw path.buildCodeFrameError('v-else 必须紧跟在 v-if 或 v-else-if 元素之后');
    }
    appendElse(t, prevPath.node.expression, path.node);
    path.remove();
  }
}

module.exports = { transformStructuralDirectives, transformElseDirectives };
