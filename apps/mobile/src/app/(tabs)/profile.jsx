import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/utils/auth/useAuth";
import useUser from "@/utils/auth/useUser";
import { useQuery } from "@tanstack/react-query";
import {
  User,
  LogOut,
  Shield,
  Heart,
  Star,
  Trophy,
  Calendar,
} from "lucide-react-native";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { isAuthenticated, signOut } = useAuth();
  const { data: user, loading } = useUser();

  // Fetch children data when authenticated
  const { data: children = [], isLoading: childrenLoading } = useQuery({
    queryKey: ['children'],
    queryFn: async () => {
      const response = await fetch('/api/children');
      if (!response.ok) {
        throw new Error('Failed to fetch children');
      }
      return response.json();
    },
    enabled: !!isAuthenticated,
  });

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: () => {
          signOut();
          Alert.alert("Logged Out", "You have been logged out successfully.");
        },
      },
    ]);
  };

  const getTotalLifetimeStars = () => {
    return children.reduce((sum, child) => sum + (child.total_stars || 0), 0);
  };

  const getTotalWeeklyStars = () => {
    // For now, return 0 since weekly stars aren't in the database yet
    return 0;
  };

  const getMostSuccessfulChild = () => {
    if (children.length === 0) return null;
    return children.reduce((prev, current) =>
      (prev.total_stars || 0) > (current.total_stars || 0) ? prev : current,
    );
  };

  const mostSuccessfulChild = getMostSuccessfulChild();

  return (
    <LinearGradient
      colors={["#8B5CF6", "#7C3AED", "#6D28D9"]}
      style={{ flex: 1, paddingTop: insets.top }}
    >
      <StatusBar style="light" />

      <View style={{ padding: 16 }}>
        <Text
          style={{
            fontSize: 24,
            fontWeight: "bold",
            textAlign: "center",
            color: "white",
            marginBottom: 20,
          }}
        >
          Profile 👤
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: 16 }}>
          {/* User Profile Section */}
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 12,
              padding: 20,
              marginBottom: 16,
            }}
          >
            <View style={{ alignItems: "center", marginBottom: 20 }}>
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  backgroundColor: "#8B5CF6",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 12,
                }}
              >
                <User size={40} color="white" />
              </View>

              {isAuthenticated ? (
                <View style={{ alignItems: "center" }}>
                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: "600",
                      color: "#1F2937",
                      marginBottom: 4,
                    }}
                  >
                    {user?.name || user?.email || "User"}
                  </Text>
                  <View
                    style={{
                      backgroundColor: "#10B981",
                      borderRadius: 12,
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                    }}
                  >
                    <Text
                      style={{
                        color: "white",
                        fontSize: 12,
                        fontWeight: "500",
                      }}
                    >
                      Parent Account
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={{ alignItems: "center" }}>
                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: "600",
                      color: "#1F2937",
                      marginBottom: 4,
                    }}
                  >
                    Guest User
                  </Text>
                  <View
                    style={{
                      backgroundColor: "#6B7280",
                      borderRadius: 12,
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                    }}
                  >
                    <Text
                      style={{
                        color: "white",
                        fontSize: 12,
                        fontWeight: "500",
                      }}
                    >
                      Not Logged In
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {isAuthenticated && (
              <TouchableOpacity
                style={{
                  backgroundColor: "#EF4444",
                  borderRadius: 8,
                  padding: 12,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                onPress={handleLogout}
              >
                <LogOut size={16} color="white" style={{ marginRight: 8 }} />
                <Text
                  style={{ color: "white", fontSize: 16, fontWeight: "600" }}
                >
                  Logout
                </Text>
              </TouchableOpacity>
            )}

            {!isAuthenticated && (
              <View
                style={{
                  backgroundColor: "#F0F9FF",
                  borderRadius: 8,
                  padding: 12,
                  borderWidth: 1,
                  borderColor: "#0EA5E9",
                }}
              >
                <Text
                  style={{
                    color: "#0284C7",
                    fontSize: 14,
                    textAlign: "center",
                  }}
                >
                  💡 Login from the Home tab to save your progress across
                  devices!
                </Text>
              </View>
            )}
          </View>

          {/* Family Statistics */}
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 12,
              padding: 16,
              marginBottom: 16,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                marginBottom: 16,
                color: "#1F2937",
              }}
            >
              Family Achievements 🏆
            </Text>

            <View style={{ gap: 16 }}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: "#F0FDF4",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <User size={20} color="#10B981" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, color: "#6B7280" }}>
                    Children
                  </Text>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#1F2937",
                    }}
                  >
                    {children.length}{" "}
                    {children.length === 1 ? "child" : "children"}
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: "#FEF3C7",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <Star size={20} color="#F59E0B" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, color: "#6B7280" }}>
                    Total Lifetime Stars
                  </Text>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#1F2937",
                    }}
                  >
                    {getTotalLifetimeStars()} ⭐
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: "#F3E8FF",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <Calendar size={20} color="#8B5CF6" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, color: "#6B7280" }}>
                    This Week's Stars
                  </Text>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#1F2937",
                    }}
                  >
                    {getTotalWeeklyStars()} ⭐
                  </Text>
                </View>
              </View>

              {mostSuccessfulChild && (
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      backgroundColor: "#FEF3C7",
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: 12,
                    }}
                  >
                    <Trophy size={20} color="#F59E0B" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, color: "#6B7280" }}>
                      Star Champion
                    </Text>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "600",
                        color: "#1F2937",
                      }}
                    >
                      {mostSuccessfulChild.name} (
                      {mostSuccessfulChild.total_stars || 0} ⭐)
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </View>

          {/* App Features */}
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 12,
              padding: 16,
              marginBottom: 16,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                marginBottom: 16,
                color: "#1F2937",
              }}
            >
              App Features 🚀
            </Text>

            <View style={{ gap: 12 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 8,
                }}
              >
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: "#F0F9FF",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <Text style={{ fontSize: 16 }}>✅</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "500",
                      color: "#1F2937",
                    }}
                  >
                    Task Management
                  </Text>
                  <Text style={{ fontSize: 12, color: "#6B7280" }}>
                    Create and assign tasks with star values
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 8,
                }}
              >
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: "#F0F9FF",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <Text style={{ fontSize: 16 }}>🎁</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "500",
                      color: "#1F2937",
                    }}
                  >
                    Reward System
                  </Text>
                  <Text style={{ fontSize: 12, color: "#6B7280" }}>
                    Set up rewards that can be earned with stars
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 8,
                }}
              >
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: "#F0F9FF",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <Text style={{ fontSize: 16 }}>📊</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "500",
                      color: "#1F2937",
                    }}
                  >
                    Progress Tracking
                  </Text>
                  <Text style={{ fontSize: 12, color: "#6B7280" }}>
                    Monitor weekly progress and lifetime achievements
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 8,
                }}
              >
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: "#F0F9FF",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <Text style={{ fontSize: 16 }}>👨‍👩‍👧‍👦</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "500",
                      color: "#1F2937",
                    }}
                  >
                    Multi-Child Support
                  </Text>
                  <Text style={{ fontSize: 12, color: "#6B7280" }}>
                    Manage tasks and rewards for multiple children
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Privacy & Support */}
          <View
            style={{ backgroundColor: "white", borderRadius: 12, padding: 16 }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                marginBottom: 16,
                color: "#1F2937",
              }}
            >
              Privacy & Support 🛡️
            </Text>

            <View style={{ gap: 12 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 8,
                }}
              >
                <Shield size={20} color="#8B5CF6" style={{ marginRight: 12 }} />
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "500",
                      color: "#1F2937",
                    }}
                  >
                    Privacy First
                  </Text>
                  <Text style={{ fontSize: 12, color: "#6B7280" }}>
                    Your data is secure and never shared
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 8,
                }}
              >
                <Heart size={20} color="#EF4444" style={{ marginRight: 12 }} />
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "500",
                      color: "#1F2937",
                    }}
                  >
                    Family Safe
                  </Text>
                  <Text style={{ fontSize: 12, color: "#6B7280" }}>
                    Designed specifically for family use
                  </Text>
                </View>
              </View>
            </View>

            <View
              style={{
                marginTop: 16,
                paddingTop: 16,
                borderTopWidth: 1,
                borderTopColor: "#E5E7EB",
                alignItems: "center",
              }}
            >
              <Text
                style={{ fontSize: 12, color: "#6B7280", textAlign: "center" }}
              >
                Star Jar Rewards v1.0.0
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: "#6B7280",
                  textAlign: "center",
                  marginTop: 4,
                }}
              >
                Helping families grow together ⭐
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}