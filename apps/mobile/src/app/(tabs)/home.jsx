import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useAuth } from "@/utils/auth/useAuth";
import useUser from "@/utils/auth/useUser";
import { FontAwesome } from "@expo/vector-icons";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signIn, signUp, signOut, isAuthenticated, isReady } = useAuth();
  const { data: user, loading: userLoading } = useUser();

  const handleSignIn = async () => {
    try {
      signIn();
    } catch (error) {
      console.error("Sign in error:", error);
    }
  };

  const handleSignUp = async () => {
    try {
      signUp();
    } catch (error) {
      console.error("Sign up error:", error);
    }
  };

  const handleSignOut = async () => {
    try {
      signOut();
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  // Show loading while auth is initializing
  if (!isReady || userLoading) {
    return (
      <LinearGradient
        colors={["#8B5CF6", "#7C3AED", "#6D28D9"]}
        style={{
          flex: 1,
          paddingTop: insets.top,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <StatusBar style="light" />
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 16,
            padding: 24,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#374151", fontSize: 16 }}>Loading...</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={["#8B5CF6", "#7C3AED", "#6D28D9"]}
      style={{ flex: 1, paddingTop: insets.top }}
    >
      <StatusBar style="light" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 20,
          padding: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Home Section */}
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 16,
            padding: 24,
            marginBottom: 20,
            boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.15)",
            elevation: 8,
          }}
        >
          <View style={{ alignItems: "center" }}>
            <Image
              source={{
                uri: "https://ucarecdn.com/842a36e7-642c-47af-ba4b-2f38e0d87c72/-/format/auto/",
              }}
              style={{
                width: 128,
                height: 128,
                marginBottom: 16,
                borderRadius: 64,
              }}
              resizeMode="contain"
            />

            <Text
              style={{
                color: "#374151",
                marginBottom: 16,
                fontSize: 16,
                lineHeight: 24,
                textAlign: "center",
              }}
            >
              Welcome to{" "}
              <Text
                style={{
                  fontWeight: "600",
                  color: "#7C3AED",
                }}
              >
                Star Chart Rewards
              </Text>
              , the app that helps parents{" "}
              <Text
                style={{
                  fontWeight: "600",
                  color: "#059669",
                }}
              >
                motivate
              </Text>{" "}
              their kids to shine! Assign{" "}
              <Text
                style={{
                  fontWeight: "600",
                  color: "#2563EB",
                }}
              >
                tasks
              </Text>
              , award{" "}
              <Text
                style={{
                  fontWeight: "600",
                  color: "#EAB308",
                }}
              >
                points
              </Text>
              , and offer{" "}
              <Text
                style={{
                  fontWeight: "600",
                  color: "#EC4899",
                }}
              >
                rewards
              </Text>{" "}
              to encourage{" "}
              <Text
                style={{
                  fontWeight: "600",
                  color: "#6366F1",
                }}
              >
                responsibility
              </Text>{" "}
              and{" "}
              <Text
                style={{
                  fontWeight: "600",
                  color: "#F97316",
                }}
              >
                fun
              </Text>
              . Track{" "}
              <Text
                style={{
                  fontWeight: "600",
                  color: "#14B8A6",
                }}
              >
                progress
              </Text>{" "}
              and watch your kids{" "}
              <Text
                style={{
                  fontWeight: "600",
                  color: "#10B981",
                }}
              >
                grow
              </Text>
              .
            </Text>

            {!isAuthenticated || !user ? null : (
              <View>
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: "700",
                    textAlign: "center",
                    marginBottom: 16,
                    color: "#059669",
                  }}
                >
                  Welcome back, {user.email?.split("@")[0]}! 🎉
                </Text>

                <Text
                  style={{
                    textAlign: "center",
                    color: "#374151",
                    fontSize: 16,
                    fontWeight: "500",
                  }}
                >
                  Ready to help your kids earn some stars today?
                </Text>
              </View>
            )}
          </View>
        </View>

        {!isAuthenticated || !user ? (
          /* Authentication Section */
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 16,
              padding: 24,
              marginBottom: 20,
              boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.15)",
              elevation: 8,
            }}
          >
            <Text
              style={{
                fontSize: 20,
                fontWeight: "600",
                marginBottom: 16,
                textAlign: "center",
                color: "#1F2937",
              }}
            >
              Sign In to Star Chart Rewards
            </Text>

            <Text
              style={{
                textAlign: "center",
                color: "#374151",
                fontSize: 14,
                marginBottom: 20,
                lineHeight: 20,
              }}
            >
              Sign in or create an account to sync your data across all devices
              and never lose your children's progress!
            </Text>

            <TouchableOpacity
              style={{
                width: "100%",
                backgroundColor: "#7C3AED",
                padding: 16,
                borderRadius: 8,
                marginBottom: 12,
                alignItems: "center",
              }}
              onPress={handleSignIn}
            >
              <Text
                style={{
                  color: "white",
                  fontSize: 16,
                  fontWeight: "600",
                }}
              >
                Sign In
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                width: "100%",
                backgroundColor: "#F59E0B",
                padding: 16,
                borderRadius: 8,
                alignItems: "center",
                marginBottom: 16,
              }}
              onPress={handleSignUp}
            >
              <Text
                style={{
                  color: "white",
                  fontSize: 16,
                  fontWeight: "600",
                }}
              >
                Create Account
              </Text>
            </TouchableOpacity>

            <Text
              style={{
                textAlign: "center",
                color: "#374151",
                fontSize: 14,
                lineHeight: 20,
              }}
            >
              Please sign in to sync your data across all devices and track your
              children's progress!
            </Text>
          </View>
        ) : (
          /* Account Section */
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 16,
              padding: 24,
              marginBottom: 20,
              boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.15)",
              elevation: 8,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                marginBottom: 12,
                textAlign: "center",
                color: "#1F2937",
              }}
            >
              Account: {user.email}
            </Text>

            <Text
              style={{
                textAlign: "center",
                color: "#374151",
                fontSize: 14,
                marginBottom: 20,
              }}
            >
              Your data is synced across all devices. You can access Star Chart
              Rewards from any device!
            </Text>

            <TouchableOpacity
              style={{
                width: "100%",
                backgroundColor: "#EF4444",
                padding: 12,
                borderRadius: 8,
                alignItems: "center",
              }}
              onPress={handleSignOut}
            >
              <Text
                style={{
                  color: "white",
                  fontSize: 14,
                  fontWeight: "600",
                }}
              >
                Sign Out
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Quick Start Guide */}
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 16,
            padding: 20,
            boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.15)",
            elevation: 8,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "700",
              marginBottom: 16,
              color: "#1F2937",
            }}
          >
            Getting Started 🚀
          </Text>

          <View style={{ marginBottom: 12 }}>
            <Text
              style={{
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 4,
              }}
            >
              1. Sign In
            </Text>
            <Text style={{ color: "#374151", fontSize: 14, fontWeight: "500" }}>
              Create an account or sign in to sync your data across devices.
            </Text>
          </View>

          <View style={{ marginBottom: 12 }}>
            <Text
              style={{
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 4,
              }}
            >
              2. Add Children
            </Text>
            <Text style={{ color: "#374151", fontSize: 14, fontWeight: "500" }}>
              Add your children's names to track their individual progress.
            </Text>
          </View>

          <View style={{ marginBottom: 12 }}>
            <Text
              style={{
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 4,
              }}
            >
              3. Create Tasks
            </Text>
            <Text style={{ color: "#374151", fontSize: 14, fontWeight: "500" }}>
              Add tasks with star values to motivate good behavior.
            </Text>
          </View>

          <View style={{ marginBottom: 12 }}>
            <Text
              style={{
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 4,
              }}
            >
              4. Set Up Rewards
            </Text>
            <Text style={{ color: "#374151", fontSize: 14, fontWeight: "500" }}>
              Create exciting rewards that can be redeemed with earned stars.
            </Text>
          </View>

          <View>
            <Text
              style={{
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 4,
              }}
            >
              5. Monthly Prize Draw!
            </Text>
            <Text style={{ color: "#374151", fontSize: 14, fontWeight: "500" }}>
              Enter our free monthly prize draw! When a child completes at least
              1 reward per month, you get 1 entry. Subscribe for 5x entries
              total! Winners' usernames posted on social media - email us to
              claim prizes.
            </Text>
          </View>
        </View>

        {/* Social Media Links */}
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 16,
            padding: 16,
            marginTop: 20,
            alignItems: "center",
            boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.15)",
            elevation: 8,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              marginBottom: 16,
              color: "#1F2937",
            }}
          >
            Follow Us
          </Text>

          <View
            style={{
              flexDirection: "row",
              gap: 20,
              justifyContent: "center",
            }}
          >
            <TouchableOpacity
              onPress={() =>
                Linking.openURL("https://www.facebook.com/starjarrewards")
              }
              style={{
                backgroundColor: "#1877F2",
                padding: 12,
                borderRadius: 8,
                alignItems: "center",
                justifyContent: "center",
                width: 50,
                height: 50,
              }}
            >
              <FontAwesome name="facebook" size={24} color="white" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                Linking.openURL("https://www.instagram.com/starjarrewards")
              }
              style={{
                backgroundColor: "#E4405F",
                padding: 12,
                borderRadius: 8,
                alignItems: "center",
                justifyContent: "center",
                width: 50,
                height: 50,
              }}
            >
              <FontAwesome name="instagram" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Privacy Policy Link */}
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 16,
            padding: 16,
            marginTop: 20,
            alignItems: "center",
            boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.15)",
            elevation: 8,
          }}
        >
          <TouchableOpacity
            onPress={() => router.push("/privacy")}
            style={{
              paddingVertical: 8,
              paddingHorizontal: 16,
            }}
          >
            <Text
              style={{
                color: "#7C3AED",
                fontSize: 14,
                fontWeight: "500",
                textDecorationLine: "underline",
              }}
            >
              Privacy Policy
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}
