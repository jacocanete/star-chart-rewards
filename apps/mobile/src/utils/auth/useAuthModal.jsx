import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { X, Eye, EyeOff, User, Mail, Lock, Star } from "lucide-react-native";
import { useAuthStore, useAuthModal } from "./store";

export const AuthModal = () => {
  const { isOpen, mode, close } = useAuthModal();
  const { auth, setAuth } = useAuthStore();
  const insets = useSafeAreaInsets();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setFormData({ name: "", email: "", password: "", confirmPassword: "" });
    setShowPassword(false);
    setShowConfirmPassword(false);
    setLoading(false);
  };

  const handleClose = () => {
    resetForm();
    close();
  };

  const handleSubmit = async () => {
    const { name, email, password, confirmPassword } = formData;

    // Validation
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Error", "Please enter a valid email address");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters long");
      return;
    }

    if (mode === "signup") {
      if (!name) {
        Alert.alert("Error", "Please enter your full name");
        return;
      }
      if (password !== confirmPassword) {
        Alert.alert("Error", "Passwords do not match");
        return;
      }
    }

    setLoading(true);

    try {
      const endpoint =
        mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const body =
        mode === "signup"
          ? { name: name.trim(), email: email.toLowerCase().trim(), password }
          : { email: email.toLowerCase().trim(), password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      // Check if response is ok first
      if (!response.ok) {
        // Try to get error message from response
        let errorMessage = `Failed to ${mode === "signup" ? "create account" : "sign in"}`;
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errorData = await response.json();
            errorMessage = errorData.error || errorMessage;
          } else {
            const textError = await response.text();
            console.error("Non-JSON error response:", textError);
          }
        } catch (parseError) {
          console.error("Failed to parse error response:", parseError);
        }
        throw new Error(errorMessage);
      }

      // Check if response is JSON
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON success response:", text);
        throw new Error("Invalid response format");
      }

      const data = await response.json();

      // Store authentication data
      setAuth({
        jwt: data.jwt,
        user: data.user,
      });

      resetForm();
      close();

      Alert.alert(
        "Success!",
        mode === "signup" ? "Account created successfully!" : "Welcome back!",
      );
    } catch (error) {
      console.error(`${mode} error:`, error);
      Alert.alert(
        "Error",
        error.message ||
          `Failed to ${mode === "signup" ? "create account" : "sign in"}. Please try again.`,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={isOpen && !auth}
      transparent={true}
      animationType="none"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)" }}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "flex-end",
            paddingTop: insets.top + 20,
          }}
        >
          <View
            style={{
              backgroundColor: "white",
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              maxHeight: "90%",
              paddingTop: 20,
            }}
          >
            {/* Header */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                paddingHorizontal: 20,
                marginBottom: 20,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View
                  style={{
                    backgroundColor: "#8B5CF6",
                    borderRadius: 20,
                    padding: 8,
                    marginRight: 12,
                  }}
                >
                  <Star size={24} color="white" />
                </View>
                <Text
                  style={{
                    fontSize: 24,
                    fontWeight: "bold",
                    color: "#1F2937",
                  }}
                >
                  {mode === "signup" ? "Create Account" : "Sign In"}
                </Text>
              </View>

              <TouchableOpacity
                onPress={handleClose}
                style={{
                  backgroundColor: "#F3F4F6",
                  borderRadius: 20,
                  padding: 8,
                }}
              >
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={{ paddingHorizontal: 20 }}
              showsVerticalScrollIndicator={false}
            >
              {/* Name Field (Sign Up Only) */}
              {mode === "signup" && (
                <View style={{ marginBottom: 16 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#374151",
                      marginBottom: 8,
                    }}
                  >
                    Full Name
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      backgroundColor: "#F9FAFB",
                      borderWidth: 1,
                      borderColor: "#D1D5DB",
                      borderRadius: 12,
                      paddingHorizontal: 12,
                      paddingVertical: 12,
                    }}
                  >
                    <User
                      size={20}
                      color="#6B7280"
                      style={{ marginRight: 12 }}
                    />
                    <TextInput
                      value={formData.name}
                      onChangeText={(text) =>
                        setFormData((prev) => ({ ...prev, name: text }))
                      }
                      placeholder="Enter your full name"
                      placeholderTextColor="#9CA3AF"
                      style={{ flex: 1, fontSize: 16, color: "#1F2937" }}
                      autoCapitalize="words"
                    />
                  </View>
                </View>
              )}

              {/* Email Field */}
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: "#374151",
                    marginBottom: 8,
                  }}
                >
                  Email Address
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: "#F9FAFB",
                    borderWidth: 1,
                    borderColor: "#D1D5DB",
                    borderRadius: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 12,
                  }}
                >
                  <Mail size={20} color="#6B7280" style={{ marginRight: 12 }} />
                  <TextInput
                    value={formData.email}
                    onChangeText={(text) =>
                      setFormData((prev) => ({ ...prev, email: text }))
                    }
                    placeholder="Enter your email"
                    placeholderTextColor="#9CA3AF"
                    style={{ flex: 1, fontSize: 16, color: "#1F2937" }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              {/* Password Field */}
              <View style={{ marginBottom: mode === "signup" ? 16 : 24 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: "#374151",
                    marginBottom: 8,
                  }}
                >
                  Password
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: "#F9FAFB",
                    borderWidth: 1,
                    borderColor: "#D1D5DB",
                    borderRadius: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 12,
                  }}
                >
                  <Lock size={20} color="#6B7280" style={{ marginRight: 12 }} />
                  <TextInput
                    value={formData.password}
                    onChangeText={(text) =>
                      setFormData((prev) => ({ ...prev, password: text }))
                    }
                    placeholder={
                      mode === "signup"
                        ? "Create a password"
                        : "Enter your password"
                    }
                    placeholderTextColor="#9CA3AF"
                    style={{ flex: 1, fontSize: 16, color: "#1F2937" }}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={{ marginLeft: 8 }}
                  >
                    {showPassword ? (
                      <EyeOff size={20} color="#6B7280" />
                    ) : (
                      <Eye size={20} color="#6B7280" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Confirm Password Field (Sign Up Only) */}
              {mode === "signup" && (
                <View style={{ marginBottom: 24 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#374151",
                      marginBottom: 8,
                    }}
                  >
                    Confirm Password
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      backgroundColor: "#F9FAFB",
                      borderWidth: 1,
                      borderColor: "#D1D5DB",
                      borderRadius: 12,
                      paddingHorizontal: 12,
                      paddingVertical: 12,
                    }}
                  >
                    <Lock
                      size={20}
                      color="#6B7280"
                      style={{ marginRight: 12 }}
                    />
                    <TextInput
                      value={formData.confirmPassword}
                      onChangeText={(text) =>
                        setFormData((prev) => ({
                          ...prev,
                          confirmPassword: text,
                        }))
                      }
                      placeholder="Confirm your password"
                      placeholderTextColor="#9CA3AF"
                      style={{ flex: 1, fontSize: 16, color: "#1F2937" }}
                      secureTextEntry={!showConfirmPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    <TouchableOpacity
                      onPress={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      style={{ marginLeft: 8 }}
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={20} color="#6B7280" />
                      ) : (
                        <Eye size={20} color="#6B7280" />
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Submit Button */}
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={loading}
                style={{
                  backgroundColor: loading ? "#D1D5DB" : "#8B5CF6",
                  borderRadius: 12,
                  paddingVertical: 16,
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <Text
                  style={{
                    color: "white",
                    fontSize: 16,
                    fontWeight: "bold",
                  }}
                >
                  {loading
                    ? "Please wait..."
                    : mode === "signup"
                      ? "Create Account"
                      : "Sign In"}
                </Text>
              </TouchableOpacity>

              {/* Switch Mode */}
              <View style={{ alignItems: "center", marginBottom: 20 }}>
                <Text style={{ color: "#6B7280", fontSize: 14 }}>
                  {mode === "signup"
                    ? "Already have an account?"
                    : "Don't have an account?"}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    resetForm();
                    useAuthModal.setState({
                      mode: mode === "signup" ? "signin" : "signup",
                    });
                  }}
                  style={{ marginTop: 4 }}
                >
                  <Text
                    style={{
                      color: "#8B5CF6",
                      fontSize: 14,
                      fontWeight: "600",
                    }}
                  >
                    {mode === "signup" ? "Sign In" : "Create Account"}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default useAuthModal;
