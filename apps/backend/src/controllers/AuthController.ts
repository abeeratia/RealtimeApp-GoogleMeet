import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/AuthService";
import { AuthResponse } from "@google-meat/shared";

const authService = new AuthService();

// Helper to set cookie
const setRefreshTokenCookie = (res: Response, token: string) => {
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { user, accessToken, refreshToken } = await authService.register(req.body);
      
      setRefreshTokenCookie(res, refreshToken);

      const response: AuthResponse = {
        success: true,
        message: "Registration successful",
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            avatarUrl: user.avatarUrl,
          },
          accessToken,
        },
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { user, accessToken, refreshToken } = await authService.login(req.body);
      
      setRefreshTokenCookie(res, refreshToken);

      const response: AuthResponse = {
        success: true,
        message: "Login successful",
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            avatarUrl: user.avatarUrl,
          },
          accessToken,
        },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  static async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const refreshToken = req.cookies?.refreshToken;
      if (!refreshToken) {
        return res.status(401).json({ success: false, message: "No refresh token" });
      }

      const { accessToken, refreshToken: newRefreshToken } = await authService.refresh(refreshToken);
      
      setRefreshTokenCookie(res, newRefreshToken);

      res.json({
        success: true,
        data: { accessToken },
      });
    } catch (error) {
      res.clearCookie("refreshToken");
      next(error);
    }
  }

  static async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const refreshToken = req.cookies?.refreshToken;
      if (refreshToken) {
        await authService.logout(refreshToken);
      }
      
      res.clearCookie("refreshToken");
      res.json({ success: true, message: "Logged out successfully" });
    } catch (error) {
      next(error);
    }
  }

  static async me(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.userId;
      const user = await authService.getMe(userId);
      
      if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
      }

      const response: AuthResponse = {
        success: true,
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            avatarUrl: user.avatarUrl,
          },
          accessToken: "", // Omitted in /me usually
        },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}
