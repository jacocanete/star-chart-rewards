import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  FlatList,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import { useStarJarStore } from "@/utils/starJarStore";
import { UserPlus, RotateCcw, Camera, Star, Trophy } from "lucide-react-native";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [childName, setChildName] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);

  const { children, addChild, resetWeek, loadData } = useStarJarStore();

  useEffect(() => {
    loadData();
  }, []);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Please grant camera roll permissions to add child photos.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0]);
    }
  };

  const handleAddChild = () => {
    if (!childName.trim()) {
      Alert.alert("Error", "Please enter a child's name.");
      return;
    }

    // Check for duplicate names
    if (
      children.some(
        (child) => child.name.toLowerCase() === childName.trim().toLowerCase(),
      )
    ) {
      Alert.alert("Error", "A child with this name already exists.");
      return;
    }

    addChild(childName.trim(), selectedImage?.uri || null);
    setChildName("");
    setSelectedImage(null);

    Alert.alert("Success", `${childName.trim()} has been added!`);
  };

  const handleResetWeek = () => {
    Alert.alert(
      "Reset Week",
      "This will reset all children's weekly stars and delete all current tasks. Lifetime stars will be preserved. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            resetWeek();
            Alert.alert(
              "Week Reset",
              "All weekly progress has been reset for a fresh start!",
            );
          },
        },
      ],
    );
  };

  const renderLifetimeStars = ({ item: child }) => (
    <View
      style={{
        backgroundColor: "#F0FDF4",
        borderRadius: 8,
        padding: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: "#10B981",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        {child.imageUri ? (
          <Image
            source={{ uri: child.imageUri }}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              marginRight: 12,
            }}
          />
        ) : (
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "#8B5CF6",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 12,
            }}
          >
            <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>
              {child.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}

        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: "600", color: "#1F2937" }}>
            {child.name}
          </Text>
          <View
            style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}
          >
            <Star size={14} color="#10B981" style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 14, color: "#059669" }}>
              {child.lifetimeStars} lifetime stars
            </Text>
          </View>
        </View>

        <View
          style={{
            backgroundColor: "#10B981",
            borderRadius: 6,
            paddingHorizontal: 8,
            paddingVertical: 4,
          }}
        >
          <Text style={{ color: "white", fontSize: 12, fontWeight: "600" }}>
            {child.weeklyStars} this week
          </Text>
        </View>
      </View>
    </View>
  );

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
          Settings ⚙️
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: 16 }}>
          {/* Add Child Section */}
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
              Add New Child 👶
            </Text>

            {/* Child Image Picker */}
            <View style={{ alignItems: "center", marginBottom: 16 }}>
              <TouchableOpacity
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  backgroundColor: selectedImage ? "transparent" : "#F3F4F6",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 2,
                  borderColor: "#D1D5DB",
                  borderStyle: "dashed",
                }}
                onPress={pickImage}
              >
                {selectedImage ? (
                  <Image
                    source={{ uri: selectedImage.uri }}
                    style={{ width: 76, height: 76, borderRadius: 38 }}
                  />
                ) : (
                  <Camera size={24} color="#6B7280" />
                )}
              </TouchableOpacity>
              <Text
                style={{
                  fontSize: 12,
                  color: "#6B7280",
                  marginTop: 8,
                  textAlign: "center",
                }}
              >
                Tap to add photo (optional)
              </Text>
            </View>

            <TextInput
              style={{
                borderWidth: 1,
                borderColor: "#D1D5DB",
                borderRadius: 8,
                padding: 12,
                marginBottom: 16,
                fontSize: 16,
              }}
              placeholder="Enter child's name"
              value={childName}
              onChangeText={setChildName}
            />

            <TouchableOpacity
              style={{
                backgroundColor: "#8B5CF6",
                borderRadius: 8,
                padding: 14,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
              onPress={handleAddChild}
            >
              <UserPlus size={16} color="white" style={{ marginRight: 8 }} />
              <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>
                Add Child
              </Text>
            </TouchableOpacity>
          </View>

          {/* Current Children */}
          {children.length > 0 && (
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
                Your Children ({children.length}) 👨‍👩‍👧‍👦
              </Text>

              <FlatList
                data={children}
                renderItem={renderLifetimeStars}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
              />
            </View>
          )}

          {/* Weekly Reset */}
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
                marginBottom: 12,
                color: "#1F2937",
              }}
            >
              Weekly Management 📅
            </Text>

            <Text
              style={{
                fontSize: 14,
                color: "#6B7280",
                marginBottom: 16,
                lineHeight: 20,
              }}
            >
              Reset all children's weekly stars and tasks for a fresh start.
              Lifetime achievements will be preserved.
            </Text>

            <TouchableOpacity
              style={{
                backgroundColor: "#EF4444",
                borderRadius: 8,
                padding: 14,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
              onPress={handleResetWeek}
            >
              <RotateCcw size={16} color="white" style={{ marginRight: 8 }} />
              <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>
                Reset All Weekly Progress
              </Text>
            </TouchableOpacity>
          </View>

          {/* App Statistics */}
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
              App Statistics 📊
            </Text>

            <View style={{ gap: 12 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 14, color: "#4B5563" }}>
                  Total Children:
                </Text>
                <Text
                  style={{ fontSize: 14, fontWeight: "600", color: "#1F2937" }}
                >
                  {children.length}
                </Text>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 14, color: "#4B5563" }}>
                  Total Lifetime Stars:
                </Text>
                <Text
                  style={{ fontSize: 14, fontWeight: "600", color: "#10B981" }}
                >
                  {children.reduce(
                    (sum, child) => sum + child.lifetimeStars,
                    0,
                  )}{" "}
                  ⭐
                </Text>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 14, color: "#4B5563" }}>
                  Total Weekly Stars:
                </Text>
                <Text
                  style={{ fontSize: 14, fontWeight: "600", color: "#F59E0B" }}
                >
                  {children.reduce((sum, child) => sum + child.weeklyStars, 0)}{" "}
                  ⭐
                </Text>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 14, color: "#4B5563" }}>
                  Active Tasks:
                </Text>
                <Text
                  style={{ fontSize: 14, fontWeight: "600", color: "#8B5CF6" }}
                >
                  {children.reduce(
                    (sum, child) =>
                      sum + child.tasks.filter((t) => !t.completed).length,
                    0,
                  )}
                </Text>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 14, color: "#4B5563" }}>
                  Available Rewards:
                </Text>
                <Text
                  style={{ fontSize: 14, fontWeight: "600", color: "#F59E0B" }}
                >
                  {children.reduce(
                    (sum, child) => sum + child.rewards.length,
                    0,
                  )}
                </Text>
              </View>
            </View>
          </View>

          {/* App Information */}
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
              About Star Jar Rewards ℹ️
            </Text>

            <Text
              style={{
                fontSize: 14,
                color: "#4B5563",
                lineHeight: 20,
                marginBottom: 12,
              }}
            >
              Star Jar Rewards helps parents motivate their children through a
              fun and engaging star-based reward system.
            </Text>

            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 12, color: "#6B7280" }}>
                • Create tasks and assign star values
              </Text>
              <Text style={{ fontSize: 12, color: "#6B7280" }}>
                • Set up rewards that can be redeemed with stars
              </Text>
              <Text style={{ fontSize: 12, color: "#6B7280" }}>
                • Track weekly progress and lifetime achievements
              </Text>
              <Text style={{ fontSize: 12, color: "#6B7280" }}>
                • Motivate positive behavior and responsibility
              </Text>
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
                Version 1.0.0
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: "#6B7280",
                  textAlign: "center",
                  marginTop: 4,
                }}
              >
                Made with ❤️ for families
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}
