const render = () => (
  <div>
    {type === "A" ? (
      <span>A</span>
    ) : type === "B" ? (
      <span>B</span>
    ) : (
      <span>default</span>
    )}
  </div>
);