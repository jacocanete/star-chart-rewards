import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const authKey = `${process.env.EXPO_PUBLIC_PROJECT_GROUP_ID}-jwt`;

/**
 * This store manages the authentication state of the application.
 */
export const useAuthStore = create((set) => ({
  isReady: false,
  auth: null,
  setAuth: async (auth) => {
    if (auth) {
      await SecureStore.setItemAsync(authKey, JSON.stringify(auth));
    } else {
      // Clear all user data when signing out
      await SecureStore.deleteItemAsync(authKey);

      // Clear all local app data stored in AsyncStorage
      try {
        const keys = await AsyncStorage.getAllKeys();
        // Filter out any app-specific data keys and remove them
        const appDataKeys = keys.filter(
          (key) =>
            key.includes("starJarRewards") ||
            key.includes("user_") ||
            key.includes("starJar") ||
            key.includes("children") ||
            key.includes("rewards") ||
            key.includes("tasks"),
        );
        if (appDataKeys.length > 0) {
          await AsyncStorage.multiRemove(appDataKeys);
        }
      } catch (error) {
        console.error("Error clearing local data:", error);
      }
    }
    set({ auth });
  },
}));

/**
 * This store manages the state of the authentication modal.
 */
export const useAuthModal = create((set) => ({
  isOpen: false,
  mode: "signup",
  open: (options) => set({ isOpen: true, mode: options?.mode || "signup" }),
  close: () => set({ isOpen: false }),
}));
