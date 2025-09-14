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
import { Gift, Trash2, Star, Plus, Minus } from "lucide-react-native";

export default function RewardsScreen() {
  const insets = useSafeAreaInsets();
  const [rewardText, setRewardText] = useState("");
  const [rewardStars, setRewardStars] = useState("");
  const [showManualAllocation, setShowManualAllocation] = useState(null);
  const [allocationAmount, setAllocationAmount] = useState("");

  const {
    children,
    selectedChildId,
    selectChild,
    addReward,
    redeemReward,
    deleteReward,
    getSelectedChild,
    getUnallocatedStars,
    getRewardProgress,
    allocateStarsToReward,
    removeStarsFromReward,
    loadData,
  } = useStarJarStore();

  useEffect(() => {
    loadData();
  }, []);

  const selectedChild = getSelectedChild();
  const unallocatedStars = getUnallocatedStars();

  const handleAddReward = () => {
    if (!selectedChild) {
      Alert.alert("Error", "Please select a child first.");
      return;
    }

    if (!rewardText.trim()) {
      Alert.alert("Error", "Please enter a reward.");
      return;
    }

    const stars = parseInt(rewardStars);
    if (isNaN(stars) || stars <= 0) {
      Alert.alert("Error", "Please enter valid stars (positive number).");
      return;
    }

    addReward(rewardText.trim(), stars);
    setRewardText("");
    setRewardStars("");

    Alert.alert("Success", "Reward added successfully!");
  };

  const handleManualAllocation = (rewardId, isAdding) => {
    const amount = parseInt(allocationAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert("Error", "Please enter a valid number of stars.");
      return;
    }

    const success = isAdding
      ? allocateStarsToReward(rewardId, amount)
      : removeStarsFromReward(rewardId, amount);

    if (success) {
      const reward = selectedChild.rewards.find((r) => r.id === rewardId);
      Alert.alert(
        "Success",
        `${isAdding ? "Allocated" : "Removed"} ${amount} stars ${isAdding ? "to" : "from"} "${reward?.text}"`,
      );
      setShowManualAllocation(null);
      setAllocationAmount("");
    } else {
      if (isAdding) {
        Alert.alert(
          "Error",
          `Not enough unallocated stars. You have ${unallocatedStars} stars available.`,
        );
      } else {
        const currentProgress = getRewardProgress(rewardId);
        Alert.alert(
          "Error",
          `Cannot remove more stars than allocated. This reward currently has ${currentProgress} stars allocated.`,
        );
      }
    }
  };

  const handleRedeemReward = (rewardId) => {
    const reward = selectedChild?.rewards.find((r) => r.id === rewardId);
    if (!reward) return;

    const allocatedStars = getRewardProgress(rewardId);

    if (allocatedStars < reward.stars) {
      Alert.alert(
        "Not Enough Stars Allocated",
        `"${reward.text}" needs ${reward.stars} stars but only has ${allocatedStars} stars allocated. Allocate more stars to this reward to redeem it.`,
      );
      return;
    }

    Alert.alert(
      "Redeem Reward",
      `Redeem "${reward.text}" for ${reward.stars} allocated stars?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Redeem",
          onPress: () => {
            const success = redeemReward(rewardId);
            if (success) {
              Alert.alert(
                "Congratulations!",
                `${selectedChild.name} earned: ${reward.text}! 🎉`,
              );
            }
          },
        },
      ],
    );
  };

  const handleDeleteReward = (rewardId) => {
    const reward = selectedChild?.rewards.find((r) => r.id === rewardId);
    if (!reward) return;

    const allocatedStars = getRewardProgress(rewardId);
    const warningMessage =
      allocatedStars > 0
        ? `This will also return ${allocatedStars} allocated stars to the unallocated pool.`
        : "";

    Alert.alert(
      "Delete Reward",
      `Are you sure you want to delete "${reward.text}"? ${warningMessage}`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteReward(rewardId),
        },
      ],
    );
  };

  const renderProgressBar = (current, total) => {
    const percentage = Math.min((current / total) * 100, 100);
    return (
      <View
        style={{
          backgroundColor: "#E5E7EB",
          height: 8,
          borderRadius: 4,
          marginTop: 6,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            backgroundColor: percentage === 100 ? "#10B981" : "#3B82F6",
            height: "100%",
            width: `${percentage}%`,
            borderRadius: 4,
          }}
        />
      </View>
    );
  };

  const renderReward = ({ item: reward }) => {
    const allocatedStars = getRewardProgress(reward.id);
    const canRedeem = allocatedStars >= reward.stars;
    const progressPercentage = Math.min(
      (allocatedStars / reward.stars) * 100,
      100,
    );

    return (
      <View
        style={{
          backgroundColor: canRedeem ? "#F0FDF4" : "#F9FAFB",
          borderRadius: 12,
          padding: 16,
          marginBottom: 12,
          borderWidth: canRedeem ? 2 : 1,
          borderColor: canRedeem ? "#10B981" : "#E5E7EB",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 8,
          }}
        >
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text
              style={{
                color: canRedeem ? "#047857" : "#1F2937",
                fontSize: 16,
                fontWeight: "600",
                marginBottom: 4,
              }}
            >
              {reward.text}
            </Text>
            <Text
              style={{
                color: canRedeem ? "#059669" : "#6B7280",
                fontSize: 14,
                fontWeight: "500",
              }}
            >
              {allocatedStars} / {reward.stars} ⭐ (
              {progressPercentage.toFixed(0)}%)
            </Text>

            {/* Progress Bar */}
            {renderProgressBar(allocatedStars, reward.stars)}

            {canRedeem && (
              <Text
                style={{
                  color: "#10B981",
                  fontSize: 12,
                  fontWeight: "600",
                  marginTop: 6,
                }}
              >
                ✅ Ready to redeem!
              </Text>
            )}
          </View>

          <View style={{ alignItems: "flex-end" }}>
            <View style={{ flexDirection: "row", gap: 8, marginBottom: 8 }}>
              <TouchableOpacity
                style={{
                  backgroundColor: canRedeem ? "#10B981" : "#9CA3AF",
                  borderRadius: 8,
                  padding: 8,
                  opacity: canRedeem ? 1 : 0.5,
                }}
                onPress={() => handleRedeemReward(reward.id)}
                disabled={!canRedeem}
              >
                <Gift size={16} color="white" />
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  backgroundColor: "#EF4444",
                  borderRadius: 8,
                  padding: 8,
                }}
                onPress={() => handleDeleteReward(reward.id)}
              >
                <Trash2 size={16} color="white" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={{
                backgroundColor: "#3B82F6",
                borderRadius: 6,
                paddingHorizontal: 8,
                paddingVertical: 4,
              }}
              onPress={() => setShowManualAllocation(reward.id)}
            >
              <Text
                style={{
                  color: "white",
                  fontSize: 12,
                  fontWeight: "500",
                }}
              >
                Allocate
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Manual Allocation UI */}
        {showManualAllocation === reward.id && (
          <View
            style={{
              backgroundColor: "#F3F4F6",
              borderRadius: 8,
              padding: 12,
              marginTop: 8,
            }}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#1F2937",
                marginBottom: 8,
              }}
            >
              Allocate Stars to "{reward.text}"
            </Text>

            <Text
              style={{
                fontSize: 12,
                color: "#6B7280",
                marginBottom: 8,
              }}
            >
              Unallocated stars available: {unallocatedStars} ⭐
            </Text>

            <TextInput
              style={{
                backgroundColor: "white",
                borderWidth: 1,
                borderColor: "#D1D5DB",
                borderRadius: 6,
                padding: 8,
                fontSize: 14,
                marginBottom: 8,
              }}
              placeholder="Enter stars to allocate/remove"
              value={allocationAmount}
              onChangeText={setAllocationAmount}
              keyboardType="numeric"
            />

            <View style={{ flexDirection: "row", gap: 8 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: "#10B981",
                  borderRadius: 6,
                  padding: 8,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                onPress={() => handleManualAllocation(reward.id, true)}
              >
                <Plus size={14} color="white" style={{ marginRight: 4 }} />
                <Text
                  style={{
                    color: "white",
                    fontSize: 12,
                    fontWeight: "600",
                  }}
                >
                  Allocate
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: "#EF4444",
                  borderRadius: 6,
                  padding: 8,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                onPress={() => handleManualAllocation(reward.id, false)}
              >
                <Minus size={14} color="white" style={{ marginRight: 4 }} />
                <Text
                  style={{
                    color: "white",
                    fontSize: 12,
                    fontWeight: "600",
                  }}
                >
                  Remove
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  backgroundColor: "#6B7280",
                  borderRadius: 6,
                  padding: 8,
                  justifyContent: "center",
                }}
                onPress={() => {
                  setShowManualAllocation(null);
                  setAllocationAmount("");
                }}
              >
                <Text
                  style={{
                    color: "white",
                    fontSize: 12,
                    fontWeight: "600",
                  }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  };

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
            textShadowColor: "rgba(0, 0, 0, 0.3)",
            textShadowOffset: { width: 0, height: 2 },
            textShadowRadius: 4,
          }}
        >
          Rewards 🎁
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: 16 }}>
          {/* Child Selection */}
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 16,
              padding: 20,
              marginBottom: 16,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.15,
              shadowRadius: 12,
              elevation: 10,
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
              Select Child
            </Text>

            {children.length === 0 ? (
              <View
                style={{
                  backgroundColor: "#F3F4F6",
                  borderRadius: 12,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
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
                  No children added yet. Go to Settings to add children.
                </Text>
              </View>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: "row", gap: 12 }}>
                  {children.map((child) => (
                    <TouchableOpacity
                      key={child.id}
                      style={{
                        backgroundColor:
                          selectedChildId === child.id ? "#8B5CF6" : "#F8FAFC",
                        borderRadius: 12,
                        padding: 16,
                        minWidth: 90,
                        alignItems: "center",
                        borderWidth: selectedChildId === child.id ? 0 : 2,
                        borderColor: "#E2E8F0",
                        shadowColor:
                          selectedChildId === child.id ? "#8B5CF6" : "#000",
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity:
                          selectedChildId === child.id ? 0.25 : 0.08,
                        shadowRadius: 8,
                        elevation: selectedChildId === child.id ? 6 : 3,
                      }}
                      onPress={() => selectChild(child.id)}
                    >
                      <Text
                        style={{
                          color:
                            selectedChildId === child.id ? "white" : "#1F2937",
                          fontWeight: "600",
                          textAlign: "center",
                          fontSize: 16,
                          textShadowColor:
                            selectedChildId === child.id
                              ? "rgba(0, 0, 0, 0.2)"
                              : "transparent",
                          textShadowOffset: { width: 0, height: 1 },
                          textShadowRadius: 2,
                        }}
                      >
                        {child.name}
                      </Text>
                      <View
                        style={{
                          backgroundColor:
                            selectedChildId === child.id
                              ? "rgba(255, 255, 255, 0.2)"
                              : "#FEF3C7",
                          borderRadius: 8,
                          paddingHorizontal: 8,
                          paddingVertical: 4,
                          marginTop: 8,
                          minWidth: 50,
                          alignItems: "center",
                        }}
                      >
                        <Text
                          style={{
                            color:
                              selectedChildId === child.id
                                ? "white"
                                : "#F59E0B",
                            fontSize: 12,
                            fontWeight: "600",
                            textShadowColor:
                              selectedChildId === child.id
                                ? "rgba(0, 0, 0, 0.2)"
                                : "transparent",
                            textShadowOffset: { width: 0, height: 1 },
                            textShadowRadius: 1,
                          }}
                        >
                          {child.weeklyStars} ⭐
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            )}
          </View>

          {/* Current Stars Display */}
          {selectedChild && (
            <View
              style={{
                backgroundColor: "white",
                borderRadius: 16,
                padding: 20,
                marginBottom: 16,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.15,
                shadowRadius: 12,
                elevation: 10,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "700",
                  color: "#1F2937",
                  marginBottom: 16,
                  textAlign: "center",
                }}
              >
                {selectedChild.name}'s Star Allocation
              </Text>

              <View style={{ flexDirection: "row", gap: 12 }}>
                {/* Total Stars */}
                <View style={{ flex: 1 }}>
                  <LinearGradient
                    colors={["#FEF3C7", "#FDE68A", "#F59E0B"]}
                    style={{
                      borderRadius: 12,
                      padding: 16,
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 20,
                        fontWeight: "800",
                        color: "#92400E",
                      }}
                    >
                      {selectedChild.weeklyStars} ⭐
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "600",
                        color: "#B45309",
                        marginTop: 2,
                      }}
                    >
                      TOTAL EARNED
                    </Text>
                  </LinearGradient>
                </View>

                {/* Allocated Stars */}
                <View style={{ flex: 1 }}>
                  <LinearGradient
                    colors={["#DBEAFE", "#BFDBFE", "#3B82F6"]}
                    style={{
                      borderRadius: 12,
                      padding: 16,
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 20,
                        fontWeight: "800",
                        color: "#1E40AF",
                      }}
                    >
                      {selectedChild.weeklyStars - unallocatedStars} ⭐
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "600",
                        color: "#1D4ED8",
                        marginTop: 2,
                      }}
                    >
                      ALLOCATED
                    </Text>
                  </LinearGradient>
                </View>

                {/* Unallocated Stars */}
                <View style={{ flex: 1 }}>
                  <LinearGradient
                    colors={["#F3F4F6", "#E5E7EB", "#6B7280"]}
                    style={{
                      borderRadius: 12,
                      padding: 16,
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 20,
                        fontWeight: "800",
                        color: "#374151",
                      }}
                    >
                      {unallocatedStars} ⭐
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "600",
                        color: "#4B5563",
                        marginTop: 2,
                      }}
                    >
                      AVAILABLE
                    </Text>
                  </LinearGradient>
                </View>
              </View>
            </View>
          )}

          {/* Add Reward Section */}
          {selectedChild && (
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
                  fontSize: 16,
                  fontWeight: "600",
                  marginBottom: 12,
                  color: "#1F2937",
                }}
              >
                Add Reward for {selectedChild.name}:
              </Text>

              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: "#D1D5DB",
                  borderRadius: 8,
                  padding: 12,
                  marginBottom: 12,
                  fontSize: 16,
                }}
                placeholder="Enter reward (e.g., Ice cream)"
                value={rewardText}
                onChangeText={setRewardText}
              />

              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: "#D1D5DB",
                  borderRadius: 8,
                  padding: 12,
                  marginBottom: 16,
                  fontSize: 16,
                }}
                placeholder="Stars needed (e.g., 50)"
                value={rewardStars}
                onChangeText={setRewardStars}
                keyboardType="numeric"
              />

              <TouchableOpacity
                style={{
                  backgroundColor: "#F59E0B",
                  borderRadius: 8,
                  padding: 14,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                onPress={handleAddReward}
              >
                <Gift size={16} color="white" style={{ marginRight: 8 }} />
                <Text
                  style={{ color: "white", fontSize: 16, fontWeight: "600" }}
                >
                  Add Reward
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Rewards List */}
          {selectedChild && (
            <View
              style={{
                backgroundColor: "white",
                borderRadius: 12,
                padding: 16,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  marginBottom: 12,
                  color: "#1F2937",
                }}
              >
                {selectedChild.name}'s Rewards:
              </Text>

              {selectedChild.rewards.length === 0 ? (
                <Text
                  style={{
                    color: "#6B7280",
                    fontStyle: "italic",
                    textAlign: "center",
                    padding: 20,
                  }}
                >
                  No rewards yet. Add some rewards above!
                </Text>
              ) : (
                <>
                  <View
                    style={{
                      backgroundColor: "#F0F9FF",
                      borderRadius: 8,
                      padding: 12,
                      marginBottom: 12,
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
                      💡 Progress bars show how close each reward is to
                      completion. Use "Allocate" to manually assign stars to
                      rewards!
                    </Text>
                  </View>
                  <FlatList
                    data={selectedChild.rewards}
                    renderItem={renderReward}
                    keyExtractor={(item) => item.id.toString()}
                    scrollEnabled={false}
                  />
                </>
              )}
            </View>
          )}

          {!selectedChild && children.length > 0 && (
            <View
              style={{
                backgroundColor: "white",
                borderRadius: 12,
                padding: 20,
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
                Please select a child to view and manage rewards.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}
