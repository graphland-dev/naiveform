export default () => ({
  queueBoard: {
    path: process.env.QUEUE_BOARD_PATH ?? '/admin/queues',
  },
});
