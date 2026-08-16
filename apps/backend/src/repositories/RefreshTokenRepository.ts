import { RefreshToken, IRefreshToken } from "../models/RefreshToken";

export class RefreshTokenRepository {
  async findByToken(token: string): Promise<IRefreshToken | null> {
    return RefreshToken.findOne({ token });
  }

  async create(tokenData: Partial<IRefreshToken>): Promise<IRefreshToken> {
    const refreshToken = new RefreshToken(tokenData);
    return refreshToken.save();
  }

  async deleteByToken(token: string): Promise<void> {
    await RefreshToken.deleteOne({ token });
  }

  async deleteAllForUser(userId: string): Promise<void> {
    await RefreshToken.deleteMany({ userId });
  }
}
