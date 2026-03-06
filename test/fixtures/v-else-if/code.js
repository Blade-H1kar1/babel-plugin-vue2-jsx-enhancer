const render = () => (
  <div>
    <span v-if={type === 'A'}>A</span>
    <span v-else-if={type === 'B'}>B</span>
    <span v-else>default</span>
  </div>
);
