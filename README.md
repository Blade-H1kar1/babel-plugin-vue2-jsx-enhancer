# babel-plugin-vue2-jsx-enhancer

为 Vue 2 JSX 提供模板指令增强的 Babel 插件，让你在 JSX 中使用接近 SFC 模板的指令写法。

## 功能特性

| 指令 / 语法 | 转换目标                                 | 说明                                         |
| ----------- | ---------------------------------------- | -------------------------------------------- |
| `v-html`    | `domProps={{ innerHTML }}`               | 渲染原始 HTML                                |
| `v-slot`    | `scopedSlots={{ name: (scope) => ... }}` | 具名作用域插槽                               |
| `v-if`      | `condition ? node : null`                | 条件渲染                                     |
| `v-for`     | `.map()` 调用                            | 列表渲染，同时兼容数组与对象，自动注入 `key` |
| `xxx_sync`  | `attrs` + `on["update:xxx"]`             | `.sync` 双向绑定语法糖                       |

## 安装

```bash
npm install babel-plugin-vue2-jsx-enhancer --save-dev
```

## 配置

在 `.babelrc` 或 `babel.config.js` 中添加：

```json
{
  "plugins": ["babel-plugin-vue2-jsx-enhancer"]
}
```

---

## 各功能示例

### v-html — 原始 HTML 渲染

```jsx
<div v-html={rawHtml} />
```

---

### v-slot — 作用域插槽

支持具名插槽与默认插槽，支持解构 scope 参数。

```jsx
<MyComp>
  <template v-slot:header={scope}>
    <h1>{scope.title}</h1>
  </template>
</MyComp>
```

---

### v-if — 条件渲染

```jsx
<div v-if={isVisible}>内容</div>
```

---

### v-for — 列表渲染

```jsx
<li v-for={(item, index) in list}>{item.name}</li>
```

**对象遍历（同一套写法自动适配）：**

当 `list` 是对象时，`item` 为属性值，`index` 为属性名（字符串 key）。

**自动注入 `key`：** 若 JSX 元素上未显式指定 `key`，插件会自动注入 `key={_idx}`（`.map()` 的数字下标）。如需语义更明确的 key，请手动指定：

```jsx
<li v-for={(item) in list} key={item.id}>{item.name}</li>
```

---

### xxx_sync — 双向绑定语法糖

对应 Vue 2 模板中的 `.sync` 修饰符。

```jsx
<MyComp value_sync={this.formData.name} />
```

---

## License

MIT
