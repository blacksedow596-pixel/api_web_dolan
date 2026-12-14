import { Router } from 'express';
import * as kuis from '../controllers/kuis.controller.js';
import { authGuru } from '../middleware/authGuru.js';
import { tangkap } from '../utils/tangkap.js';

const router = Router();

router.use(authGuru);
router.get('/', tangkap(kuis.daftar));
router.post('/', tangkap(kuis.buat));
router.get('/:id', tangkap(kuis.detail));
router.put('/:id', tangkap(kuis.ubah));
router.delete('/:id', tangkap(kuis.hapus));

export default router;
