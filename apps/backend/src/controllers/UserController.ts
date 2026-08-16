import { Request, Response, NextFunction } from "express";
import { UserService } from "../services/UserService";
import { AuthResponse } from "@google-meat/shared";

const userService = new UserService();

export class UserController {
  static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.userId;
      const user = await userService.updateProfile(userId, req.body);

      const response: AuthResponse = {
        success: true,
        message: "Profile updated successfully",
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            avatarUrl: user.avatarUrl,
          },
          accessToken: "", // not used in profile update usually
        },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  static async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.userId;
      await userService.changePassword(userId, req.body);

      res.json({
        success: true,
        message: "Password changed successfully",
      });
    } catch (error) {
      next(error);
    }
  }
}
