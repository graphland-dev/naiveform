import config__app from '@/config/config__app.config';
import config__auth from '@/config/config__auth.config';
import config__cors from '@/config/config__cors.config';
import config__database from '@/config/config__database.config';
import config__mail from '@/config/config__mail.config';
import config__redis from '@/config/config__redis.config';
import config__queueBoard from '@/config/config__queue-board.config';
import config__r2 from '@/config/config__r2.config';

export default [
  config__app,
  config__auth,
  config__cors,
  config__database,
  config__mail,
  config__redis,
  config__queueBoard,
  config__r2,
];
