const transformVHtml = require('./transformers/v-html');
const transformVSlot = require('./transformers/v-slot');
const { transformStructuralDirectives, transformElseDirectives } = require('./transformers/structural');
const transformPropSync = require('./transformers/prop-sync');

module.exports = function ({ types: t }) {
  return {
    inherits: require('@babel/plugin-syntax-jsx').default,
    visitor: {
      JSXElement: {
        // enter 阶段：属性增强 + 结构转换（与原有行为一致）
        enter(path) {
          transformVHtml(t, path);
          transformVSlot(t, path);

          const transformedNode = transformStructuralDirectives(t, path);
          if (transformedNode) {
            const isInsideJSX = path.parentPath.isJSXElement() || path.parentPath.isJSXFragment();
            const replacement = isInsideJSX ? t.jSXExpressionContainer(transformedNode) : transformedNode;
            path.replaceWith(replacement);
          }
        },
        // exit 阶段：专门处理 v-else-if / v-else
        // 必须在 exit：此时该节点的子树已全部完成转换，path.node 是最终状态
        exit(path) {
          transformElseDirectives(t, path);
        },
      },

      JSXAttribute(path) {
        // 3. 语法糖 (Syntactic Sugar)
        transformPropSync(t, path);
      },
    },
  };
};
