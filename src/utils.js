const SYNC_RE = /^(.+)_sync$/;
const SLOT_RE = /^v-slot(?::(.+))?$/;

/**
 * 查找并移除 JSX 属性，返回属性值
 * 直接操作 node.attributes 数组（避免 path.remove() 留下占位节点）
 */
function findAndRemoveAttr(t, path, name) {
  const attributes = path.node.openingElement.attributes;

  for (let i = attributes.length - 1; i >= 0; i--) {
    const attr = attributes[i];
    if (t.isJSXAttribute(attr) && t.isJSXIdentifier(attr.name) && attr.name.name === name) {
      const value = attr.value;
      attributes.splice(i, 1);
      return t.isJSXExpressionContainer(value) ? value.expression : value;
    }
  }
  return null;
}

/**
 * 将对象表达式转换为对象模式 (用于函数参数解构)
 * e.g. {{ a, b }} -> { a, b }
 */
function convertExprToPattern(t, expr) {
  if (t.isObjectExpression(expr)) {
    return t.objectPattern(
      expr.properties.map((prop) => {
        if (t.isObjectProperty(prop)) {
          return t.objectProperty(prop.key, prop.value, prop.computed, prop.shorthand);
        }
        return prop;
      })
    );
  }
  return expr;
}

/**
 * 检测并移除无值 JSX 属性（如 v-else），返回是否存在
 */
function hasAndRemoveAttr(t, path, name) {
  const attributes = path.node.openingElement.attributes;

  for (let i = attributes.length - 1; i >= 0; i--) {
    const attr = attributes[i];
    if (t.isJSXAttribute(attr) && t.isJSXIdentifier(attr.name) && attr.name.name === name) {
      attributes.splice(i, 1);
      return true;
    }
  }
  return false;
}

module.exports = {
  SYNC_RE,
  SLOT_RE,
  findAndRemoveAttr,
  hasAndRemoveAttr,
  convertExprToPattern,
};
