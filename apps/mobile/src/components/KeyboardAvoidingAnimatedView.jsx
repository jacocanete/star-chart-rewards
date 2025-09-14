import React, { useRef, useEffect } from "react";
import { Platform, Keyboard, KeyboardAvoidingView } from "react-native";

// Try to import react-native-reanimated, but provide fallback if not available
let Animated, useAnimatedStyle, useSharedValue, withTiming;
try {
  const reanimated = require("react-native-reanimated");
  Animated = reanimated.default || reanimated;
  useAnimatedStyle = reanimated.useAnimatedStyle;
  useSharedValue = reanimated.useSharedValue;
  withTiming = reanimated.withTiming;
} catch (error) {
  // Fallback to regular React Native Animated if reanimated is not available
  const { Animated: RNAnimated } = require("react-native");
  Animated = { View: RNAnimated.View };
  useAnimatedStyle = () => ({});
  useSharedValue = (initialValue) => ({ value: initialValue });
  withTiming = (value, config) => value;
}

const KeyboardAvoidingAnimatedView = (props, ref) => {
  const {
    children,
    behavior = Platform.OS === "ios" ? "padding" : "height",
    keyboardVerticalOffset = 0,
    style,
    contentContainerStyle,
    enabled = true,
    onLayout,
    ...leftoverProps
  } = props;

  const animatedViewRef = useRef(null);
  const initialHeightRef = useRef(0);
  const bottomRef = useRef(0);
  const bottomHeight = useSharedValue(0);

  useEffect(() => {
    if (!enabled) return;

    const onKeyboardShow = (event) => {
      const { duration, endCoordinates } = event;
      const animatedView = animatedViewRef.current;

      if (!animatedView) return;

      let height = 0;
      const keyboardY = endCoordinates.screenY - keyboardVerticalOffset;
      height = Math.max(animatedView.y + animatedView.height - keyboardY, 0);

      try {
        bottomHeight.value = withTiming(height, {
          duration: duration > 10 ? duration : 300,
        });
      } catch (error) {
        // Fallback: just set the value directly if animations fail
        bottomHeight.value = height;
      }
      bottomRef.current = height;
    };

    const onKeyboardHide = () => {
      try {
        bottomHeight.value = withTiming(0, { duration: 300 });
      } catch (error) {
        bottomHeight.value = 0;
      }
      bottomRef.current = 0;
    };

    const keyboardShowListener = Keyboard.addListener(
      "keyboardWillShow",
      onKeyboardShow,
    );
    const keyboardHideListener = Keyboard.addListener(
      "keyboardWillHide",
      onKeyboardHide,
    );

    return () => {
      keyboardShowListener?.remove();
      keyboardHideListener?.remove();
    };
  }, [keyboardVerticalOffset, enabled, bottomHeight]);

  const animatedStyle = useAnimatedStyle(() => {
    try {
      if (behavior === "height") {
        return {
          height: initialHeightRef.current - bottomHeight.value,
          flex: bottomHeight.value > 0 ? 0 : null,
        };
      }
      if (behavior === "padding") {
        return {
          paddingBottom: bottomHeight.value,
        };
      }
      return {};
    } catch (error) {
      return {};
    }
  });

  const positionAnimatedStyle = useAnimatedStyle(() => {
    try {
      return {
        bottom: bottomHeight.value,
      };
    } catch (error) {
      return {};
    }
  });

  const handleLayout = (event) => {
    const layout = event.nativeEvent.layout;
    animatedViewRef.current = layout;

    // initial height before keybaord appears
    if (!initialHeightRef.current) {
      initialHeightRef.current = layout.height;
    }

    if (onLayout) {
      onLayout(event);
    }
  };

  const renderContent = () => {
    if (behavior === "position") {
      return (
        <Animated.View style={[contentContainerStyle, positionAnimatedStyle]}>
          {children}
        </Animated.View>
      );
    }
    // render children if padding or height
    return children;
  };

  // for web, default to unused keyboard avoiding view
  if (Platform.OS === "web") {
    return (
      <KeyboardAvoidingView
        behavior={behavior}
        style={style}
        contentContainerStyle={contentContainerStyle}
        {...leftoverProps}
      >
        {children}
      </KeyboardAvoidingView>
    );
  }

  return (
    <Animated.View
      ref={ref}
      style={[style, animatedStyle]}
      onLayout={handleLayout}
      {...leftoverProps}
    >
      {renderContent()}
    </Animated.View>
  );
};

KeyboardAvoidingAnimatedView.displayName = "KeyboardAvoidingAnimatedView";

export default KeyboardAvoidingAnimatedView;
