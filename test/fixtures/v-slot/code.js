const render = () => (
  <MyComp>
    <template v-slot:header>
      <h1>title</h1>
    </template>
    <template v-slot={scope}>
      <p>{scope.text}</p>
    </template>
    <template v-slot:footer>
      <span>footer</span>
    </template>
  </MyComp>
);
