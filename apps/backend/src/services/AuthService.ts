import { UserRepository } from "../repositories/UserRepository";
import { RefreshTokenRepository } from "../repositories/RefreshTokenRepository";
import { RegisterCredentials, LoginCredentials } from "@google-meat/shared";
import { ConflictError, UnauthorizedError } from "../errors";
import bcrypt from "bcrypt";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../utils/jwt";

export class AuthService {
  private userRepository: UserRepository;
  private refreshTokenRepository: RefreshTokenRepository;

  constructor() {
    this.userRepository = new UserRepository();
    this.refreshTokenRepository = new RefreshTokenRepository();
  }

  async register(data: RegisterCredentials) {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictError("Email already in use");
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const user = await this.userRepository.create({
      name: data.name,
      email: data.email,
      passwordHash,
    });

    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    // Save refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await this.refreshTokenRepository.create({
      token: refreshToken,
      userId: user.id as any,
      expiresAt,
    });

    return { user, accessToken, refreshToken };
  }

  async login(data: LoginCredentials) {
    const user = await this.userRepository.findByEmail(data.email);
    if (!user) {
      throw new UnauthorizedError("Invalid credentials");
    }

    const isMatch = await bcrypt.compare(data.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError("Invalid credentials");
    }

    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.refreshTokenRepository.create({
      token: refreshToken,
      userId: user.id as any,
      expiresAt,
    });

    return { user, accessToken, refreshToken };
  }

  async refresh(token: string) {
    const storedToken = await this.refreshTokenRepository.findByToken(token);
    if (!storedToken) {
      throw new UnauthorizedError("Invalid refresh token");
    }

    try {
      const payload = verifyRefreshToken(token);
      
      const newAccessToken = generateAccessToken(payload.userId);
      const newRefreshToken = generateRefreshToken(payload.userId);

      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      // Rotate token: delete old, create new
      await this.refreshTokenRepository.deleteByToken(token);
      await this.refreshTokenRepository.create({
        token: newRefreshToken,
        userId: payload.userId as any,
        expiresAt,
      });

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      // If token is invalid or expired, delete it from DB
      await this.refreshTokenRepository.deleteByToken(token);
      throw new UnauthorizedError("Invalid or expired refresh token");
    }
  }

  async logout(token: string) {
    await this.refreshTokenRepository.deleteByToken(token);
  }

  async getMe(userId: string) {
    return this.userRepository.findById(userId);
  }
}
