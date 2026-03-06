const render = () => (
  <MyComp
    scopedSlots={{
      header: () => (
        <template>
          <h1>title</h1>
        </template>
      ),
      default: (scope) => (
        <template>
          <p>{scope.text}</p>
        </template>
      ),
      footer: () => (
        <template>
          <span>footer</span>
        </template>
      ),
    }}
  ></MyComp>
);