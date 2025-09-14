import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { useStarJarStore } from "@/utils/starJarStore";
import { Check, Trash2, Plus, Minus, Target } from "lucide-react-native";

export default function TasksScreen() {
  const insets = useSafeAreaInsets();
  const [taskText, setTaskText] = useState("");
  const [taskStars, setTaskStars] = useState("");
  const [linkedRewardId, setLinkedRewardId] = useState(null);
  const [showRewardPicker, setShowRewardPicker] = useState(false);

  const {
    children,
    selectedChildId,
    selectChild,
    addTask,
    completeTask,
    deleteTask,
    getSelectedChild,
    loadData,
  } = useStarJarStore();

  useEffect(() => {
    loadData();
  }, []);

  const selectedChild = getSelectedChild();

  const handleAddTask = (isPositive = true) => {
    if (!selectedChild) {
      Alert.alert("Error", "Please select a child first.");
      return;
    }

    if (!taskText.trim()) {
      Alert.alert("Error", "Please enter a task.");
      return;
    }

    const stars = parseInt(taskStars);
    if (isNaN(stars) || stars <= 0) {
      Alert.alert("Error", "Please enter valid stars (positive number).");
      return;
    }

    // Only allow linking to rewards for positive star tasks
    const rewardId = isPositive && linkedRewardId ? linkedRewardId : null;

    addTask(taskText.trim(), stars, isPositive, rewardId);
    setTaskText("");
    setTaskStars("");
    setLinkedRewardId(null);
    setShowRewardPicker(false);

    const linkedReward = rewardId
      ? selectedChild.rewards.find((r) => r.id === rewardId)
      : null;
    const message = linkedReward
      ? `Task added and linked to "${linkedReward.text}" reward!`
      : `Task ${isPositive ? "added" : "added (deducts stars)"}!`;

    Alert.alert("Success", message);
  };

  const handleCompleteTask = (taskId) => {
    const task = selectedChild?.tasks.find((t) => t.id === taskId);
    if (!task) return;

    const linkedReward = task.linkedRewardId
      ? selectedChild.rewards.find((r) => r.id === task.linkedRewardId)
      : null;

    const message =
      linkedReward && task.stars > 0
        ? `Complete "${task.text}" for ${task.stars > 0 ? "+" : ""}${task.stars} stars?\n\nThese stars will be allocated to "${linkedReward.text}"`
        : `Complete "${task.text}" for ${task.stars > 0 ? "+" : ""}${task.stars} stars?`;

    Alert.alert("Complete Task", message, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Complete",
        onPress: () => {
          completeTask(taskId);
          const successMessage =
            linkedReward && task.stars > 0
              ? `Task completed! ${task.stars} stars allocated to "${linkedReward.text}"`
              : `Task completed! ${task.stars > 0 ? "+" : ""}${task.stars} stars awarded.`;
          Alert.alert("Great job!", successMessage);
        },
      },
    ]);
  };

  const handleDeleteTask = (taskId) => {
    const task = selectedChild?.tasks.find((t) => t.id === taskId);
    if (!task) return;

    Alert.alert(
      "Delete Task",
      `Are you sure you want to delete "${task.text}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteTask(taskId),
        },
      ],
    );
  };

  const renderChildCard = ({ item: child }) => {
    const isSelected = selectedChildId === child.id;

    return (
      <TouchableOpacity
        style={{
          backgroundColor: "white",
          borderRadius: 12,
          padding: 16,
          marginRight: 12,
          borderWidth: isSelected ? 2 : 1,
          borderColor: isSelected ? "#8B5CF6" : "#E5E7EB",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 3,
        }}
        onPress={() => selectChild(child.id)}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: isSelected ? "#8B5CF6" : "#1F2937",
            textAlign: "center",
            marginBottom: 8,
          }}
        >
          {child.name}
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: "#6B7280",
            textAlign: "center",
          }}
        >
          {child.weeklyStars} ⭐ this week
        </Text>
      </TouchableOpacity>
    );
  };

  const renderTask = ({ item: task }) => {
    const isCompleted = task.completed;
    const linkedReward = task.linkedRewardId
      ? selectedChild?.rewards.find((r) => r.id === task.linkedRewardId)
      : null;

    return (
      <View
        style={{
          backgroundColor: isCompleted ? "#F0FDF4" : "white",
          borderRadius: 12,
          padding: 16,
          marginBottom: 12,
          borderWidth: 1,
          borderColor: isCompleted ? "#BBF7D0" : "#E5E7EB",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 2,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: isCompleted ? "#059669" : "#1F2937",
                textDecorationLine: isCompleted ? "line-through" : "none",
                marginBottom: 4,
              }}
            >
              {task.text}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: task.stars > 0 ? "#059669" : "#DC2626",
                fontWeight: "500",
              }}
            >
              {task.stars > 0 ? "+" : ""}
              {task.stars} ⭐
            </Text>
            {linkedReward && (
              <View
                style={{
                  backgroundColor: "#F0F9FF",
                  borderRadius: 6,
                  padding: 6,
                  marginTop: 4,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Target size={12} color="#0284C7" />
                <Text
                  style={{
                    fontSize: 12,
                    color: "#0284C7",
                    fontWeight: "500",
                    marginLeft: 4,
                  }}
                >
                  → {linkedReward.text}
                </Text>
              </View>
            )}
            {isCompleted && (
              <Text
                style={{
                  fontSize: 12,
                  color: "#6B7280",
                  marginTop: 4,
                }}
              >
                Completed{" "}
                {new Date(
                  task.completedAt || task.createdAt,
                ).toLocaleDateString()}
              </Text>
            )}
          </View>

          <View style={{ flexDirection: "row", gap: 8 }}>
            {!isCompleted && (
              <TouchableOpacity
                style={{
                  backgroundColor: "#10B981",
                  borderRadius: 8,
                  padding: 8,
                }}
                onPress={() => handleCompleteTask(task.id)}
              >
                <Check size={16} color="white" />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={{
                backgroundColor: "#EF4444",
                borderRadius: 8,
                padding: 8,
              }}
              onPress={() => handleDeleteTask(task.id)}
            >
              <Trash2 size={16} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderRewardOption = (reward) => {
    const isSelected = linkedRewardId === reward.id;
    return (
      <TouchableOpacity
        key={reward.id}
        style={{
          backgroundColor: isSelected ? "#8B5CF6" : "#F8FAFC",
          borderRadius: 8,
          padding: 12,
          marginBottom: 8,
          borderWidth: isSelected ? 0 : 1,
          borderColor: "#E5E7EB",
        }}
        onPress={() => {
          setLinkedRewardId(isSelected ? null : reward.id);
          setShowRewardPicker(false);
        }}
      >
        <Text
          style={{
            color: isSelected ? "white" : "#1F2937",
            fontSize: 14,
            fontWeight: "500",
          }}
        >
          {reward.text} ({reward.stars} ⭐)
        </Text>
      </TouchableOpacity>
    );
  };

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
        <Text
          style={{
            fontSize: 28,
            fontWeight: "800",
            textAlign: "center",
            color: "white",
            marginBottom: 24,
            textShadowColor: "rgba(0, 0, 0, 0.3)",
            textShadowOffset: { width: 0, height: 2 },
            textShadowRadius: 4,
          }}
        >
          Task Manager 📋
        </Text>

        {/* Child Selection */}
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 16,
            padding: 20,
            marginBottom: 20,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 12,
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
            Select Child
          </Text>

          {children.length === 0 ? (
            <Text
              style={{
                color: "#6B7280",
                fontStyle: "italic",
                textAlign: "center",
                fontSize: 16,
              }}
            >
              No children added yet. Go to Settings to add children.
            </Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <FlatList
                data={children}
                renderItem={renderChildCard}
                keyExtractor={(item) => item.id.toString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                scrollEnabled={false}
              />
            </ScrollView>
          )}
        </View>

        {/* Add Task Form */}
        {selectedChild && (
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 16,
              padding: 20,
              marginBottom: 20,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 12,
              elevation: 8,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                marginBottom: 16,
                color: "#1F2937",
                textAlign: "center",
              }}
            >
              Add Task for {selectedChild.name}
            </Text>

            <TextInput
              style={{
                borderWidth: 2,
                borderColor: "#E5E7EB",
                borderRadius: 12,
                padding: 14,
                marginBottom: 12,
                fontSize: 16,
                backgroundColor: "#F9FAFB",
              }}
              placeholder="Enter task description"
              value={taskText}
              onChangeText={setTaskText}
            />

            <TextInput
              style={{
                borderWidth: 2,
                borderColor: "#E5E7EB",
                borderRadius: 12,
                padding: 14,
                marginBottom: 12,
                fontSize: 16,
                backgroundColor: "#F9FAFB",
              }}
              placeholder="Star value (e.g., 5)"
              value={taskStars}
              onChangeText={setTaskStars}
              keyboardType="numeric"
            />

            {/* Optional Reward Linking */}
            {selectedChild.rewards.length > 0 && (
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "600",
                    color: "#1F2937",
                    marginBottom: 8,
                  }}
                >
                  Link to Reward (Optional)
                </Text>

                {linkedRewardId ? (
                  <View
                    style={{
                      backgroundColor: "#EDE9FE",
                      borderRadius: 8,
                      padding: 12,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Text
                      style={{
                        color: "#6D28D9",
                        fontSize: 14,
                        fontWeight: "500",
                        flex: 1,
                      }}
                    >
                      →{" "}
                      {
                        selectedChild.rewards.find(
                          (r) => r.id === linkedRewardId,
                        )?.text
                      }
                    </Text>
                    <TouchableOpacity
                      onPress={() => setLinkedRewardId(null)}
                      style={{
                        backgroundColor: "#6D28D9",
                        borderRadius: 6,
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                      }}
                    >
                      <Text style={{ color: "white", fontSize: 12 }}>
                        Clear
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={{
                      backgroundColor: "#F8FAFC",
                      borderWidth: 1,
                      borderColor: "#E5E7EB",
                      borderRadius: 8,
                      padding: 12,
                      alignItems: "center",
                    }}
                    onPress={() => setShowRewardPicker(!showRewardPicker)}
                  >
                    <Text
                      style={{
                        color: "#6B7280",
                        fontSize: 14,
                        fontWeight: "500",
                      }}
                    >
                      {showRewardPicker
                        ? "Hide Rewards"
                        : "Choose Reward to Link"}
                    </Text>
                  </TouchableOpacity>
                )}

                {showRewardPicker && !linkedRewardId && (
                  <View style={{ marginTop: 8 }}>
                    <Text
                      style={{
                        fontSize: 12,
                        color: "#6B7280",
                        marginBottom: 8,
                      }}
                    >
                      Select a reward to automatically allocate stars when this
                      task is completed:
                    </Text>
                    {selectedChild.rewards.map(renderRewardOption)}
                  </View>
                )}
              </View>
            )}

            <View style={{ flexDirection: "row", gap: 12 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: "#10B981",
                  borderRadius: 12,
                  padding: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                onPress={() => handleAddTask(true)}
              >
                <Plus size={18} color="white" style={{ marginRight: 8 }} />
                <Text
                  style={{
                    color: "white",
                    fontSize: 16,
                    fontWeight: "600",
                  }}
                >
                  Add Task
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: "#EF4444",
                  borderRadius: 12,
                  padding: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                onPress={() => handleAddTask(false)}
              >
                <Minus size={18} color="white" style={{ marginRight: 8 }} />
                <Text
                  style={{
                    color: "white",
                    fontSize: 16,
                    fontWeight: "600",
                  }}
                >
                  Deduct Stars
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Task List */}
        {selectedChild && (
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 16,
              padding: 20,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 12,
              elevation: 8,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                marginBottom: 16,
                color: "#1F2937",
                textAlign: "center",
              }}
            >
              {selectedChild.name}'s Tasks
            </Text>

            {selectedChild.tasks.length === 0 ? (
              <Text
                style={{
                  color: "#6B7280",
                  fontStyle: "italic",
                  textAlign: "center",
                  fontSize: 16,
                }}
              >
                No tasks yet. Add some tasks above to get started!
              </Text>
            ) : (
              <FlatList
                data={selectedChild.tasks}
                renderItem={renderTask}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
              />
            )}
          </View>
        )}

        {!selectedChild && children.length > 0 && (
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 16,
              padding: 20,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 12,
              elevation: 8,
            }}
          >
            <Text
              style={{
                color: "#6B7280",
                fontStyle: "italic",
                textAlign: "center",
                fontSize: 16,
              }}
            >
              Please select a child above to view and manage their tasks.
            </Text>
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}
