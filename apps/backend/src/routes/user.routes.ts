import { Router } from "express";
import { UserController } from "../controllers/UserController";
import { validate } from "../middleware/validate";
import { authenticate } from "../middleware/authenticate";
import { UpdateProfileSchema, ChangePasswordSchema } from "@google-meat/shared";

const router = Router();

// All user routes are protected
router.use(authenticate);

router.put("/profile", validate(UpdateProfileSchema), UserController.updateProfile);
router.put("/password", validate(ChangePasswordSchema), UserController.changePassword);

export default router;
