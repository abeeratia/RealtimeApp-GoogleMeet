"use client";

import { useAuth } from "@/hooks/useAuth";
import { useUser } from "@/hooks/useUser";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  UpdateProfileSchema,
  ChangePasswordSchema,
  UpdateProfileData,
  ChangePasswordData,
} from "@google-meat/shared";
import { useState } from "react";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { updateProfile, isUpdatingProfile, changePassword, isChangingPassword } = useUser();
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm<UpdateProfileData>({
    resolver: zodResolver(UpdateProfileSchema),
    defaultValues: {
      name: user?.name || "",
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword,
  } = useForm<ChangePasswordData>({
    resolver: zodResolver(ChangePasswordSchema),
  });

  const onProfileSubmit = async (data: UpdateProfileData) => {
    try {
      setProfileMessage("");
      await updateProfile(data);
      setProfileMessage("Profile updated successfully!");
    } catch (err: any) {
      setProfileMessage(err.response?.data?.message || "Failed to update profile");
    }
  };

  const onPasswordSubmit = async (data: ChangePasswordData) => {
    try {
      setPasswordMessage("");
      await changePassword(data);
      setPasswordMessage("Password changed successfully!");
      resetPassword();
    } catch (err: any) {
      setPasswordMessage(err.response?.data?.message || "Failed to change password");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white shadow sm:rounded-lg px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium leading-6 text-gray-900">Profile Settings</h3>
        <div className="mt-2 max-w-xl text-sm text-gray-500">
          <p>Update your account's profile information.</p>
        </div>
        
        <form className="mt-5" onSubmit={handleProfileSubmit(onProfileSubmit)}>
          {profileMessage && <p className="mb-4 text-sm font-medium text-indigo-600">{profileMessage}</p>}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Email Address</label>
              <input
                type="email"
                disabled
                value={user?.email || ""}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 bg-gray-50 shadow-sm sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Display Name</label>
              <input
                type="text"
                {...registerProfile("name")}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
              />
              {profileErrors.name && <p className="mt-1 text-sm text-red-600">{profileErrors.name.message}</p>}
            </div>
          </div>
          <div className="mt-5">
            <button
              type="submit"
              disabled={isUpdatingProfile}
              className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {isUpdatingProfile ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white shadow sm:rounded-lg px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium leading-6 text-gray-900">Change Password</h3>
        <form className="mt-5" onSubmit={handlePasswordSubmit(onPasswordSubmit)}>
          {passwordMessage && <p className="mb-4 text-sm font-medium text-indigo-600">{passwordMessage}</p>}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Current Password</label>
              <input
                type="password"
                {...registerPassword("oldPassword")}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
              />
              {passwordErrors.oldPassword && <p className="mt-1 text-sm text-red-600">{passwordErrors.oldPassword.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">New Password</label>
              <input
                type="password"
                {...registerPassword("newPassword")}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
              />
              {passwordErrors.newPassword && <p className="mt-1 text-sm text-red-600">{passwordErrors.newPassword.message}</p>}
            </div>
          </div>
          <div className="mt-5">
            <button
              type="submit"
              disabled={isChangingPassword}
              className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {isChangingPassword ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>
      
      <div className="bg-white shadow sm:rounded-lg px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium leading-6 text-red-600">Danger Zone</h3>
        <div className="mt-5">
           <button
              onClick={() => logout()}
              className="inline-flex items-center rounded-md border border-transparent bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            >
              Sign Out
            </button>
        </div>
      </div>
    </div>
  );
}
