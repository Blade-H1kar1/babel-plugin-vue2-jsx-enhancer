const render = () => {
  return (
    <div v-if={show} v-for={(item, index) in list} test_sync={this.val}>
      <span v-html={item.content} />
    </div>
  );
};
