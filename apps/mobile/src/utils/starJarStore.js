import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORE_KEY = "starJarRewards_store";

const getWeekStart = () => {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const diff = now.getDate() - dayOfWeek;
  const weekStart = new Date(now.setDate(diff));
  weekStart.setHours(0, 0, 0, 0);
  return weekStart.toISOString();
};

const initialState = {
  children: [],
  selectedChildId: null,
  currentWeek: getWeekStart(),
  isLoggedIn: false,
  username: "",
};

export const useStarJarStore = create((set, get) => ({
  ...initialState,

  // Clear all data (used when signing out)
  clearAllData: async () => {
    try {
      // Clear from AsyncStorage
      const keys = await AsyncStorage.getAllKeys();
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

      // Reset store to initial state
      set({ ...initialState, currentWeek: getWeekStart() });
    } catch (error) {
      console.error("Error clearing all data:", error);
    }
  },

  // Load data from AsyncStorage
  loadData: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORE_KEY);
      if (stored) {
        const data = JSON.parse(stored);

        // Ensure all children have rewardProgress initialized
        const children = (data.children || []).map((child) => ({
          ...child,
          rewardProgress: child.rewardProgress || {},
        }));

        set({
          ...data,
          children,
          currentWeek: getWeekStart(), // Always update to current week
        });
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
  },

  // Save data to AsyncStorage
  saveData: async () => {
    try {
      const state = get();
      const dataToSave = {
        children: state.children,
        selectedChildId: state.selectedChildId,
        currentWeek: state.currentWeek,
        isLoggedIn: state.isLoggedIn,
        username: state.username,
      };

      // Save to general store
      await AsyncStorage.setItem(STORE_KEY, JSON.stringify(dataToSave));

      // If logged in, also save user-specific data
      if (state.isLoggedIn && state.username) {
        const userData = {
          password: await AsyncStorage.getItem(`user_${state.username}`).then(
            (data) => {
              if (data) {
                const user = JSON.parse(data);
                return user.password;
              }
              return "";
            },
          ),
          children: state.children,
        };
        await AsyncStorage.setItem(
          `user_${state.username}`,
          JSON.stringify(userData),
        );
      }
    } catch (error) {
      console.error("Error saving data:", error);
    }
  },

  // Auth functions
  login: async (username, password) => {
    try {
      // Check if user exists
      const userData = await AsyncStorage.getItem(`user_${username}`);

      if (!userData) {
        return { success: false, error: "User not found" };
      }

      const user = JSON.parse(userData);

      if (user.password !== password) {
        return { success: false, error: "Invalid password" };
      }

      // Load user's children data
      const children = (user.children || []).map((child) => ({
        ...child,
        tasks: child.tasks || [],
        rewards: child.rewards || [],
        rewardProgress: child.rewardProgress || {}, // Track allocated stars per reward
        weeklyStars: child.weeklyStars || 0,
        lifetimeStars: child.lifetimeStars || 0,
        imageUri: child.imageUri || child.image || null,
      }));

      set({
        isLoggedIn: true,
        username,
        children,
        selectedChildId: children.length > 0 ? children[0].id : null,
      });

      get().saveData();
      return { success: true };
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, error: "Login failed" };
    }
  },

  signup: async (username, password) => {
    try {
      // Check if user already exists
      const existingUser = await AsyncStorage.getItem(`user_${username}`);
      if (existingUser) {
        return { success: false, error: "Username already exists" };
      }

      // Create new user with empty data
      const newUser = {
        password: password,
        children: [],
      };

      // Save new user
      await AsyncStorage.setItem(`user_${username}`, JSON.stringify(newUser));

      // Auto-login the new user
      set({
        isLoggedIn: true,
        username: username,
        children: [],
        selectedChildId: null,
      });

      get().saveData();
      return { success: true };
    } catch (error) {
      console.error("Signup error:", error);
      return { success: false, error: "Failed to create account" };
    }
  },

  logout: () => {
    set({
      isLoggedIn: false,
      username: "",
      children: [],
      selectedChildId: null,
    });
    get().saveData();
  },

  // Child management
  addChild: (name, imageUri = null) => {
    const newChild = {
      id: Date.now(),
      name,
      imageUri,
      weeklyStars: 0,
      lifetimeStars: 0,
      tasks: [],
      rewards: [],
      rewardProgress: {}, // Track allocated stars per reward
    };

    const children = [...get().children, newChild];
    set({
      children,
      selectedChildId:
        children.length === 1 ? newChild.id : get().selectedChildId,
    });
    get().saveData();
  },

  selectChild: (childId) => {
    set({ selectedChildId: childId });
    get().saveData();
  },

  // Task management
  addTask: (text, stars, isPositive = true, linkedRewardId = null) => {
    const { children, selectedChildId } = get();
    if (!selectedChildId) return;

    const newTask = {
      id: Date.now(),
      text,
      stars: isPositive ? stars : -stars,
      completed: false,
      createdAt: new Date().toISOString(),
      linkedRewardId, // Optional: link task to specific reward
    };

    const updatedChildren = children.map((child) => {
      if (child.id === selectedChildId) {
        return {
          ...child,
          tasks: [...child.tasks, newTask],
        };
      }
      return child;
    });

    set({ children: updatedChildren });
    get().saveData();
  },

  completeTask: (taskId) => {
    const { children, selectedChildId } = get();
    if (!selectedChildId) return;

    const updatedChildren = children.map((child) => {
      if (child.id === selectedChildId) {
        const task = child.tasks.find((t) => t.id === taskId);
        if (!task || task.completed) return child;

        const updatedTasks = child.tasks.map((t) => {
          if (t.id === taskId) {
            return { ...t, completed: true };
          }
          return t;
        });

        const newWeeklyStars = child.weeklyStars + (task.stars || 0);
        const newLifetimeStars =
          child.lifetimeStars + Math.max(0, task.stars || 0);

        // If task is linked to a reward, allocate stars automatically
        let updatedRewardProgress = { ...child.rewardProgress };
        if (task.linkedRewardId && task.stars > 0) {
          const currentProgress =
            updatedRewardProgress[task.linkedRewardId] || 0;
          updatedRewardProgress[task.linkedRewardId] =
            currentProgress + task.stars;
        }

        return {
          ...child,
          tasks: updatedTasks,
          weeklyStars: newWeeklyStars,
          lifetimeStars: newLifetimeStars,
          rewardProgress: updatedRewardProgress,
        };
      }
      return child;
    });

    set({ children: updatedChildren });
    get().saveData();
  },

  deleteTask: (taskId) => {
    const { children, selectedChildId } = get();
    if (!selectedChildId) return;

    const updatedChildren = children.map((child) => {
      if (child.id === selectedChildId) {
        return {
          ...child,
          tasks: child.tasks.filter((task) => task.id !== taskId),
        };
      }
      return child;
    });

    set({ children: updatedChildren });
    get().saveData();
  },

  // Reward management
  addReward: (text, stars) => {
    const { children, selectedChildId } = get();
    if (!selectedChildId) return;

    const newReward = {
      id: Date.now(),
      text,
      stars,
      createdAt: new Date().toISOString(),
    };

    const updatedChildren = children.map((child) => {
      if (child.id === selectedChildId) {
        return {
          ...child,
          rewards: [...child.rewards, newReward],
        };
      }
      return child;
    });

    set({ children: updatedChildren });
    get().saveData();
  },

  // Manual allocation of stars to rewards
  allocateStarsToReward: (rewardId, starsToAllocate) => {
    const { children, selectedChildId } = get();
    if (!selectedChildId) return false;

    let success = false;
    const updatedChildren = children.map((child) => {
      if (child.id === selectedChildId) {
        // Check if child has enough unallocated stars
        const allocatedStars = Object.values(child.rewardProgress || {}).reduce(
          (sum, progress) => sum + progress,
          0,
        );
        const unallocatedStars = child.weeklyStars - allocatedStars;

        if (unallocatedStars >= starsToAllocate) {
          const updatedRewardProgress = { ...child.rewardProgress };
          const currentProgress = updatedRewardProgress[rewardId] || 0;
          updatedRewardProgress[rewardId] = currentProgress + starsToAllocate;

          success = true;
          return {
            ...child,
            rewardProgress: updatedRewardProgress,
          };
        }
      }
      return child;
    });

    if (success) {
      set({ children: updatedChildren });
      get().saveData();
    }
    return success;
  },

  // Remove allocated stars from a reward
  removeStarsFromReward: (rewardId, starsToRemove) => {
    const { children, selectedChildId } = get();
    if (!selectedChildId) return false;

    let success = false;
    const updatedChildren = children.map((child) => {
      if (child.id === selectedChildId) {
        const currentProgress = child.rewardProgress[rewardId] || 0;
        if (currentProgress >= starsToRemove) {
          const updatedRewardProgress = { ...child.rewardProgress };
          updatedRewardProgress[rewardId] = Math.max(
            0,
            currentProgress - starsToRemove,
          );

          // Remove the entry if progress is 0
          if (updatedRewardProgress[rewardId] === 0) {
            delete updatedRewardProgress[rewardId];
          }

          success = true;
          return {
            ...child,
            rewardProgress: updatedRewardProgress,
          };
        }
      }
      return child;
    });

    if (success) {
      set({ children: updatedChildren });
      get().saveData();
    }
    return success;
  },

  redeemReward: (rewardId) => {
    const { children, selectedChildId } = get();
    if (!selectedChildId) return false;

    let canRedeem = false;
    const updatedChildren = children.map((child) => {
      if (child.id === selectedChildId) {
        const reward = child.rewards.find((r) => r.id === rewardId);
        const allocatedStars = child.rewardProgress[rewardId] || 0;

        if (reward && allocatedStars >= reward.stars) {
          canRedeem = true;

          // Remove the reward and clear its progress
          const updatedRewardProgress = { ...child.rewardProgress };
          delete updatedRewardProgress[rewardId];

          // Deduct the allocated stars from weekly stars
          const newWeeklyStars = child.weeklyStars - reward.stars;

          return {
            ...child,
            weeklyStars: newWeeklyStars,
            rewards: child.rewards.filter((r) => r.id !== rewardId),
            rewardProgress: updatedRewardProgress,
          };
        }
      }
      return child;
    });

    if (canRedeem) {
      set({ children: updatedChildren });
      get().saveData();
    }
    return canRedeem;
  },

  deleteReward: (rewardId) => {
    const { children, selectedChildId } = get();
    if (!selectedChildId) return;

    const updatedChildren = children.map((child) => {
      if (child.id === selectedChildId) {
        // Remove reward and clear its progress
        const updatedRewardProgress = { ...child.rewardProgress };
        delete updatedRewardProgress[rewardId];

        return {
          ...child,
          rewards: child.rewards.filter((reward) => reward.id !== rewardId),
          rewardProgress: updatedRewardProgress,
        };
      }
      return child;
    });

    set({ children: updatedChildren });
    get().saveData();
  },

  // Reset week
  resetWeek: () => {
    const updatedChildren = get().children.map((child) => ({
      ...child,
      weeklyStars: 0,
      tasks: [],
      rewardProgress: {}, // Clear reward progress on week reset
    }));

    set({
      children: updatedChildren,
      currentWeek: getWeekStart(),
    });
    get().saveData();
  },

  // Getters
  getSelectedChild: () => {
    const { children, selectedChildId } = get();
    return children.find((child) => child.id === selectedChildId) || null;
  },

  // Get unallocated stars for selected child
  getUnallocatedStars: () => {
    const child = get().getSelectedChild();
    if (!child) return 0;

    const allocatedStars = Object.values(child.rewardProgress || {}).reduce(
      (sum, progress) => sum + progress,
      0,
    );
    return Math.max(0, child.weeklyStars - allocatedStars);
  },

  // Get progress for a specific reward
  getRewardProgress: (rewardId) => {
    const child = get().getSelectedChild();
    if (!child || !child.rewardProgress) return 0;

    return child.rewardProgress[rewardId] || 0;
  },
}));
