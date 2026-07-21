export default () => ({
  app: {
    port: parseInt(process.env.PORT ?? '4001', 10),
    nodeEnv: process.env.NODE_ENV ?? 'development',
  },
});
