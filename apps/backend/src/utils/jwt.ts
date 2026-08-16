import jwt from "jsonwebtoken";

const getAccessSecret = () => process.env.JWT_ACCESS_SECRET || "default_access_secret_development_only";
const getRefreshSecret = () => process.env.JWT_REFRESH_SECRET || "default_refresh_secret_development_only";

export interface JwtPayload {
  userId: string;
}

export const generateAccessToken = (userId: string): string => {
  return jwt.sign({ userId }, getAccessSecret(), { expiresIn: "15m" });
};

export const generateRefreshToken = (userId: string): string => {
  return jwt.sign({ userId }, getRefreshSecret(), { expiresIn: "7d" });
};

export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, getAccessSecret()) as JwtPayload;
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(token, getRefreshSecret()) as JwtPayload;
};
