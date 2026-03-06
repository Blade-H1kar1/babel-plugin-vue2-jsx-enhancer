const { SLOT_RE, convertExprToPattern } = require('../utils');

/**
 * 处理 v-slot 指令 (提取子元素为 scopedSlots)
 */
function transformVSlot(t, path) {
  const childrenPaths = path.get('children');
  const slots = [];
  const indicesToRemove = [];

  childrenPaths.forEach((childPath, index) => {
    if (!childPath.isJSXElement()) return;

    const attributes = childPath.get('openingElement.attributes');
    let slotName = null;
    let slotScopeParam = null;
    let slotAttrPath = null;

    // 查找 v-slot 属性
    for (const attr of attributes) {
      const node = attr.node;
      if (t.isJSXAttribute(node)) {
        // v-slot:header
        if (t.isJSXNamespacedName(node.name) && node.name.namespace.name === 'v-slot') {
          slotName = node.name.name.name;
          slotAttrPath = attr;
        }
        // v-slot (default)
        else if (t.isJSXIdentifier(node.name)) {
          const match = node.name.name.match(SLOT_RE);
          if (match) {
            slotName = match[1] || 'default';
            slotAttrPath = attr;
          }
        }
      }

      if (slotName) {
        const val = attr.node.value;
        if (t.isJSXExpressionContainer(val)) {
          slotScopeParam = val.expression;
        }
        break;
      }
    }

    if (slotName) {
      indicesToRemove.push(index);
      // 直接 splice 移除，避免 path.remove() 留下占位节点
      const rawAttrs = childPath.node.openingElement.attributes;
      const attrIdx = rawAttrs.indexOf(slotAttrPath.node);
      if (attrIdx !== -1) rawAttrs.splice(attrIdx, 1);

      // 构造参数
      const params = slotScopeParam ? [convertExprToPattern(t, slotScopeParam)] : [];
      // 构造函数
      const slotFn = t.arrowFunctionExpression(params, childPath.node);

      slots.push(t.objectProperty(t.stringLiteral(slotName), slotFn));
    }
  });

  // 挂载到 scopedSlots
  if (slots.length > 0) {
    // 移除已提取的 slot 子节点
    for (let i = indicesToRemove.length - 1; i >= 0; i--) {
      path.node.children.splice(indicesToRemove[i], 1);
    }

    path
      .get('openingElement')
      .pushContainer(
        'attributes',
        t.jSXAttribute(t.jSXIdentifier('scopedSlots'), t.jSXExpressionContainer(t.objectExpression(slots)))
      );
  }
}

module.exports = transformVSlot;
