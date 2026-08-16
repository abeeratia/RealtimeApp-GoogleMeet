import { UserRepository } from "../repositories/UserRepository";
import { UpdateProfileData, ChangePasswordData } from "@google-meat/shared";
import { NotFoundError, UnauthorizedError } from "../errors";
import bcrypt from "bcrypt";

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async updateProfile(userId: string, data: UpdateProfileData) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    user.name = data.name;
    await user.save();
    return user;
  }

  async changePassword(userId: string, data: ChangePasswordData) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    const isMatch = await bcrypt.compare(data.oldPassword, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError("Incorrect old password");
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.newPassword, salt);

    user.passwordHash = passwordHash;
    await user.save();
  }
}
