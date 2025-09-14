import React, { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { useStarJarStore } from "@/utils/starJarStore";
import { Star, Trophy, Calendar, TrendingUp } from "lucide-react-native";

export default function StarsScreen() {
  const insets = useSafeAreaInsets();

  const {
    children,
    selectedChildId,
    selectChild,
    getSelectedChild,
    currentWeek,
    loadData,
  } = useStarJarStore();

  useEffect(() => {
    loadData();
  }, []);

  const selectedChild = getSelectedChild();

  const formatWeekDisplay = () => {
    const weekStart = new Date(currentWeek);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    return `${weekStart.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })} - ${weekEnd.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`;
  };

  const getStarsColor = (stars) => {
    if (stars >= 100) return "#10B981"; // Green for high achievers
    if (stars >= 50) return "#F59E0B"; // Gold for good progress
    if (stars >= 20) return "#8B5CF6"; // Purple for getting started
    return "#3B82F6"; // Blue for low/no stars (instead of grey)
  };

  const getStarsMessage = (stars) => {
    if (stars >= 100) return "Superstar! 🌟";
    if (stars >= 50) return "Great job! 🎉";
    if (stars >= 20) return "Keep going! 💪";
    if (stars > 0) return "Good start! 👍";
    return "Ready to earn stars! ⭐";
  };

  const renderChildCard = ({ item: child }) => {
    const starsColor = getStarsColor(child.weeklyStars);
    const message = getStarsMessage(child.weeklyStars);
    const isSelected = selectedChildId === child.id;

    return (
      <TouchableOpacity
        style={{
          backgroundColor: "white",
          borderRadius: 16,
          padding: 24,
          marginBottom: 16,
          borderWidth: isSelected ? 3 : 1,
          borderColor: isSelected ? "#8B5CF6" : "#E5E7EB",
          shadowColor: isSelected ? "#8B5CF6" : "#000",
          shadowOffset: { width: 0, height: isSelected ? 8 : 4 },
          shadowOpacity: isSelected ? 0.35 : 0.12,
          shadowRadius: isSelected ? 16 : 8,
          elevation: isSelected ? 12 : 6,
          transform: [{ scale: isSelected ? 1.02 : 1 }],
        }}
        onPress={() => selectChild(child.id)}
      >
        {/* Selection Indicator */}
        {isSelected && (
          <View
            style={{
              position: "absolute",
              top: -2,
              left: -2,
              right: -2,
              bottom: -2,
              borderRadius: 18,
              background: "linear-gradient(135deg, #8B5CF6, #7C3AED)",
              zIndex: -1,
            }}
          />
        )}

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View style={{ flex: 1, marginRight: 16 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "800",
                  color: isSelected ? "white" : "#1F2937",
                  textShadowColor: isSelected
                    ? "rgba(0, 0, 0, 0.3)"
                    : "rgba(31, 41, 55, 0.1)",
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 2,
                  flex: 1,
                }}
              >
                {child.name}
              </Text>
              {isSelected && (
                <View
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.2)",
                    borderRadius: 12,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    marginLeft: 8,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10,
                      color: "white",
                      fontWeight: "700",
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    Selected
                  </Text>
                </View>
              )}
            </View>

            <Text
              style={{
                fontSize: 15,
                color: isSelected ? "rgba(255, 255, 255, 0.9)" : "#6B7280",
                marginBottom: 16,
                fontWeight: "600",
                fontStyle: "italic",
              }}
            >
              {message}
            </Text>

            <View
              style={{
                backgroundColor: isSelected
                  ? "rgba(255, 255, 255, 0.2)"
                  : "#F8FAFC",
                borderRadius: 14,
                paddingHorizontal: 14,
                paddingVertical: 10,
                alignSelf: "flex-start",
                borderWidth: 1,
                borderColor: isSelected
                  ? "rgba(255, 255, 255, 0.3)"
                  : "#E2E8F0",
                shadowColor: isSelected ? "#000" : "#64748B",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 2,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Trophy
                  size={16}
                  color={isSelected ? "white" : starsColor}
                  style={{ marginRight: 8 }}
                />
                <Text
                  style={{
                    fontSize: 13,
                    color: isSelected ? "rgba(255, 255, 255, 0.8)" : "#64748B",
                    marginRight: 6,
                    fontWeight: "600",
                    textTransform: "uppercase",
                    letterSpacing: 0.3,
                  }}
                >
                  Lifetime Total:
                </Text>
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: "800",
                    color: isSelected ? "white" : starsColor,
                    textShadowColor: isSelected
                      ? "rgba(0, 0, 0, 0.3)"
                      : `${starsColor}20`,
                    textShadowOffset: { width: 0, height: 1 },
                    textShadowRadius: 1,
                  }}
                >
                  {child.lifetimeStars} ⭐
                </Text>
              </View>
            </View>
          </View>

          <LinearGradient
            colors={
              child.weeklyStars > 0
                ? [starsColor, starsColor + "dd", starsColor + "bb"]
                : ["#FEF3C7", "#FDE68A", "#F59E0B"]
            }
            style={{
              borderRadius: 16,
              padding: 20,
              minWidth: 90,
              alignItems: "center",
              shadowColor: isSelected
                ? "#8B5CF6"
                : child.weeklyStars > 0
                  ? starsColor
                  : "#F59E0B",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: isSelected ? 0.4 : 0.3,
              shadowRadius: 12,
              elevation: 8,
              borderWidth: 2,
              borderColor: isSelected ? "#8B5CF6" : "rgba(255, 255, 255, 0.3)",
            }}
          >
            <Text
              style={{
                fontSize: 28,
                fontWeight: "900",
                color: child.weeklyStars === 0 ? "#92400E" : "white",
                textShadowColor:
                  child.weeklyStars === 0
                    ? "rgba(255, 255, 255, 0.5)"
                    : "rgba(0, 0, 0, 0.3)",
                textShadowOffset: { width: 0, height: 2 },
                textShadowRadius: 4,
                marginBottom: 4,
              }}
            >
              {child.weeklyStars}
            </Text>
            <View
              style={{
                backgroundColor:
                  child.weeklyStars === 0
                    ? "rgba(146, 64, 14, 0.2)"
                    : "rgba(255, 255, 255, 0.25)",
                borderRadius: 8,
                paddingHorizontal: 8,
                paddingVertical: 3,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  color: child.weeklyStars === 0 ? "#92400E" : "white",
                  fontWeight: "700",
                  textTransform: "uppercase",
                  letterSpacing: 0.8,
                  textShadowColor:
                    child.weeklyStars === 0
                      ? "rgba(255, 255, 255, 0.3)"
                      : "rgba(0, 0, 0, 0.2)",
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 1,
                }}
              >
                this week
              </Text>
            </View>
          </LinearGradient>
        </View>
      </TouchableOpacity>
    );
  };

  const renderTaskHistory = ({ item: task }) => (
    <View
      style={{
        backgroundColor: task.completed ? "#F0FDF4" : "#FEF2F2",
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: task.completed ? "#BBF7D0" : "#FECACA",
        shadowColor: task.completed ? "#10B981" : "#EF4444",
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
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: task.completed ? "#059669" : "#DC2626",
              textDecorationLine: task.completed ? "line-through" : "none",
              marginBottom: 4,
            }}
          >
            {task.text}
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: task.completed ? "#059669" : "#DC2626",
              opacity: 0.7,
              fontWeight: "500",
            }}
          >
            {new Date(task.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
        <LinearGradient
          colors={
            task.stars > 0 ? ["#10B981", "#059669"] : ["#EF4444", "#DC2626"]
          }
          style={{
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 6,
            shadowColor: task.stars > 0 ? "#10B981" : "#EF4444",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <Text
            style={{
              color: "white",
              fontSize: 14,
              fontWeight: "700",
              textShadowColor: "rgba(0, 0, 0, 0.2)",
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 1,
            }}
          >
            {task.stars > 0 ? "+" : ""}
            {task.stars} ⭐
          </Text>
        </LinearGradient>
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
            fontSize: 28,
            fontWeight: "800",
            textAlign: "center",
            color: "white",
            marginBottom: 12,
            textShadowColor: "rgba(0, 0, 0, 0.3)",
            textShadowOffset: { width: 0, height: 2 },
            textShadowRadius: 4,
          }}
        >
          Weekly Progress ⭐
        </Text>

        <View
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.2)",
            borderRadius: 12,
            padding: 16,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          <Calendar size={20} color="white" style={{ marginRight: 12 }} />
          <Text
            style={{
              color: "white",
              fontSize: 16,
              textAlign: "center",
              fontWeight: "600",
              textShadowColor: "rgba(0, 0, 0, 0.2)",
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 2,
            }}
          >
            {formatWeekDisplay()}
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: 16 }}>
          {/* All Children Overview */}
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
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <TrendingUp
                size={24}
                color="#7C3AED"
                style={{ marginRight: 12 }}
              />
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "700",
                  color: "#1F2937",
                  textShadowColor: "rgba(124, 58, 237, 0.1)",
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 2,
                }}
              >
                All Children
              </Text>
            </View>

            {children.length === 0 ? (
              <View
                style={{
                  backgroundColor: "#F3F4F6",
                  borderRadius: 12,
                  padding: 20,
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
                    fontWeight: "500",
                  }}
                >
                  No children added yet. Go to Settings to add children.
                </Text>
              </View>
            ) : (
              <FlatList
                data={children}
                renderItem={renderChildCard}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
              />
            )}
          </View>

          {/* Selected Child Details */}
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
                  fontSize: 20,
                  fontWeight: "700",
                  marginBottom: 20,
                  color: "#1F2937",
                  textAlign: "center",
                  textShadowColor: "rgba(31, 41, 55, 0.1)",
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 2,
                }}
              >
                {selectedChild.name}'s Dashboard 📈
              </Text>

              {/* Stats Cards */}
              <View style={{ flexDirection: "row", gap: 16, marginBottom: 20 }}>
                <LinearGradient
                  colors={["#FEF3C7", "#FDE68A", "#F59E0B"]}
                  style={{
                    flex: 1,
                    borderRadius: 16,
                    padding: 16,
                    alignItems: "center",
                    shadowColor: "#F59E0B",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                    elevation: 6,
                  }}
                >
                  <Star size={24} color="#92400E" />
                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: "800",
                      color: "#92400E",
                      marginTop: 8,
                      textShadowColor: "rgba(255, 255, 255, 0.5)",
                      textShadowOffset: { width: 0, height: 1 },
                      textShadowRadius: 2,
                    }}
                  >
                    {selectedChild.weeklyStars}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#92400E",
                      fontWeight: "600",
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    Weekly Stars
                  </Text>
                </LinearGradient>

                <LinearGradient
                  colors={["#F0FDF4", "#D1FAE5", "#10B981"]}
                  style={{
                    flex: 1,
                    borderRadius: 16,
                    padding: 16,
                    alignItems: "center",
                    shadowColor: "#10B981",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                    elevation: 6,
                  }}
                >
                  <Trophy size={24} color="#047857" />
                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: "800",
                      color: "#047857",
                      marginTop: 8,
                      textShadowColor: "rgba(255, 255, 255, 0.5)",
                      textShadowOffset: { width: 0, height: 1 },
                      textShadowRadius: 2,
                    }}
                  >
                    {selectedChild.lifetimeStars}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#047857",
                      fontWeight: "600",
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    Lifetime Stars
                  </Text>
                </LinearGradient>
              </View>

              {/* Task History */}
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "700",
                  marginBottom: 16,
                  color: "#1F2937",
                  textShadowColor: "rgba(31, 41, 55, 0.1)",
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 2,
                }}
              >
                Recent Activity:
              </Text>

              {selectedChild.tasks.length === 0 ? (
                <View
                  style={{
                    backgroundColor: "#F3F4F6",
                    borderRadius: 12,
                    padding: 20,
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
                      fontWeight: "500",
                    }}
                  >
                    No tasks yet. Add some tasks to start earning stars!
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={selectedChild.tasks.slice(-5).reverse()}
                  renderItem={renderTaskHistory}
                  keyExtractor={(item) => item.id.toString()}
                  scrollEnabled={false}
                />
              )}
            </View>
          )}

          {/* Achievement Milestones */}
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
                fontSize: 20,
                fontWeight: "700",
                marginBottom: 20,
                color: "#1F2937",
                textAlign: "center",
                textShadowColor: "rgba(31, 41, 55, 0.1)",
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 2,
              }}
            >
              Achievement Milestones 🏆
            </Text>

            <View style={{ gap: 16 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#F8FAFC",
                  borderRadius: 12,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: "#E2E8F0",
                }}
              >
                <LinearGradient
                  colors={["#FEF3C7", "#F59E0B"]}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 16,
                    shadowColor: "#F59E0B",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 4,
                    elevation: 3,
                  }}
                >
                  <Text style={{ fontSize: 24 }}>🌟</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#1F2937",
                      marginBottom: 4,
                    }}
                  >
                    First Star
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: "#6B7280",
                      fontWeight: "500",
                    }}
                  >
                    Earn your first star by completing a task
                  </Text>
                </View>
                <View
                  style={{
                    backgroundColor: "#FEF3C7",
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#92400E",
                      fontWeight: "700",
                    }}
                  >
                    1 ⭐
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#F8FAFC",
                  borderRadius: 12,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: "#E2E8F0",
                }}
              >
                <LinearGradient
                  colors={["#EDE9FE", "#8B5CF6"]}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 16,
                    shadowColor: "#8B5CF6",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 4,
                    elevation: 3,
                  }}
                >
                  <Text style={{ fontSize: 24 }}>🎯</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#1F2937",
                      marginBottom: 4,
                    }}
                  >
                    Getting Started
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: "#6B7280",
                      fontWeight: "500",
                    }}
                  >
                    Reach 20 stars in a week
                  </Text>
                </View>
                <View
                  style={{
                    backgroundColor: "#EDE9FE",
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#7C3AED",
                      fontWeight: "700",
                    }}
                  >
                    20 ⭐
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#F8FAFC",
                  borderRadius: 12,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: "#E2E8F0",
                }}
              >
                <LinearGradient
                  colors={["#FEF3C7", "#F59E0B"]}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 16,
                    shadowColor: "#F59E0B",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 4,
                    elevation: 3,
                  }}
                >
                  <Text style={{ fontSize: 24 }}>🏅</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#1F2937",
                      marginBottom: 4,
                    }}
                  >
                    Star Collector
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: "#6B7280",
                      fontWeight: "500",
                    }}
                  >
                    Reach 50 stars in a week
                  </Text>
                </View>
                <View
                  style={{
                    backgroundColor: "#FEF3C7",
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#92400E",
                      fontWeight: "700",
                    }}
                  >
                    50 ⭐
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#F8FAFC",
                  borderRadius: 12,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: "#E2E8F0",
                }}
              >
                <LinearGradient
                  colors={["#F0FDF4", "#10B981"]}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 16,
                    shadowColor: "#10B981",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 4,
                    elevation: 3,
                  }}
                >
                  <Text style={{ fontSize: 24 }}>🏆</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#1F2937",
                      marginBottom: 4,
                    }}
                  >
                    Superstar
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: "#6B7280",
                      fontWeight: "500",
                    }}
                  >
                    Reach 100 stars in a week
                  </Text>
                </View>
                <View
                  style={{
                    backgroundColor: "#F0FDF4",
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#047857",
                      fontWeight: "700",
                    }}
                  >
                    100 ⭐
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}
