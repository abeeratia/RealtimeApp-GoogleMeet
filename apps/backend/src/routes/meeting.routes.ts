import { Router } from 'express';
import { MeetingController } from '../controllers/MeetingController';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import { CreateMeetingSchema, UpdateMeetingSchema } from '@google-meat/shared';

const router = Router();

// Protect all meeting routes
router.use(authenticate);

// CRUD operations
router.post('/', validate(CreateMeetingSchema), MeetingController.create);
router.get('/mine', MeetingController.getMine);
router.get('/:id', MeetingController.getById);
router.patch('/:id', validate(UpdateMeetingSchema), MeetingController.update);
router.delete('/:id', MeetingController.delete);

export default router;
