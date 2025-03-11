import { Router } from 'express';
const router = Router();

import {
  handleS3Config,
  handleGetS3Config,
} from '../controllers/s3-controller';

import { clientAuth } from '../middlewares/authentication';

router.post('/config', clientAuth, handleS3Config);

router.get('/config', clientAuth, handleGetS3Config);

export default router;
