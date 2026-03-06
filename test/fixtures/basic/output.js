const render = () => {
  return (Array.isArray(list) ? list : Object.keys(list)).map((_iter, _idx) => {
    const item = Array.isArray(list) ? _iter : list[_iter];
    const index = Array.isArray(list) ? _idx : _iter;
    return show ? (
      <div
        key={_idx}
        attrs={{
          test: this.val,
        }}
        on={{
          "update:test": (_v) => (this.val = _v),
        }}
      >
        <span
          domProps={{
            innerHTML: item.content,
          }}
        />
      </div>
    ) : null;
  });
};