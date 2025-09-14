import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { ArrowLeft } from "lucide-react-native";
import { useRouter } from "expo-router";

export default function PrivacyPolicyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <LinearGradient
      colors={["#8B5CF6", "#7C3AED", "#6D28D9"]}
      style={{ flex: 1, paddingTop: insets.top }}
    >
      <StatusBar style="light" />

      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            padding: 8,
            marginRight: 12,
          }}
        >
          <ArrowLeft size={24} color="white" />
        </TouchableOpacity>
        <Text
          style={{
            color: "white",
            fontSize: 20,
            fontWeight: "700",
          }}
        >
          Privacy Policy
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 20,
          padding: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 16,
            padding: 24,
            boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.15)",
            elevation: 8,
          }}
        >
          <View style={{ alignItems: "center", marginBottom: 24 }}>
            <Image
              source={{
                uri: "https://ucarecdn.com/842a36e7-642c-47af-ba4b-2f38e0d87c72/-/format/auto/",
              }}
              style={{
                width: 64,
                height: 64,
                marginBottom: 16,
                borderRadius: 32,
                pointerEvents: "none",
              }}
              contentFit="contain"
            />
            <Text
              style={{
                fontSize: 24,
                fontWeight: "700",
                color: "#7C3AED",
                textAlign: "center",
                marginBottom: 8,
              }}
            >
              Star Jar Rewards Privacy Policy
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: "#6B7280",
                textAlign: "center",
              }}
            >
              Last Updated: August 06, 2025
            </Text>
          </View>

          {/* Introduction */}
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 12,
              }}
            >
              Introduction
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
              }}
            >
              Welcome to the Star Jar Rewards app, developed by xAI. This
              Privacy Policy outlines how we collect, use, disclose, and protect
              your personal information in compliance with the UK General Data
              Protection Regulation (UK GDPR), the Data Protection Act 2018, and
              U.S. federal and state privacy laws, including the Federal Trade
              Commission (FTC) Act and applicable state regulations.
            </Text>
          </View>

          {/* Information We Collect */}
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 12,
              }}
            >
              1. Information We Collect
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 12,
              }}
            >
              We collect data to provide and improve our services, including:
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              • Personal Information: Username, email address, and password when
              you sign up or log in.
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              • Child Data: Names and optional images of children added by
              users, stored locally or synced via user account.
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              • Usage Data: Interaction data (e.g., tasks, rewards, points)
              collected to facilitate app functionality.
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
              }}
            >
              • Subscription Status: Whether a user has opted for a
              subscription, affecting prize draw entries. No financial
              information is collected unless integrated via a third-party
              payment processor for subscriptions.
            </Text>
          </View>

          {/* How We Use Your Information */}
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 12,
              }}
            >
              2. How We Use Your Information
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 12,
              }}
            >
              We utilize your data for the following purposes:
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              • Providing app services, including task and reward tracking.
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              • Personalizing user experience based on child data and progress.
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              • Administering the free prize draw (see Section 5).
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              • Improving app features and ensuring security.
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
              }}
            >
              • Communicating with users about updates or prize draw results
              (with consent).
            </Text>
          </View>

          {/* Legal Basis */}
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 12,
              }}
            >
              3. Legal Basis for Processing (UK) / Consumer Rights (US)
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 12,
              }}
            >
              UK: Processing is based on consent (for sign-up and prize draw
              entry), legitimate interests (app functionality), and contract
              performance (subscription services).
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
              }}
            >
              US: We comply with the FTC Act to prevent unfair or deceptive
              practices and respect state privacy laws. Users have rights to
              access, correct, or delete their data, and to opt-out of
              non-essential data use, by contacting us at
              help@starjarrewards.com. Users can request data access,
              correction, or deletion by contacting us at the same email.
            </Text>
          </View>

          {/* Data Sharing and Security */}
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 12,
              }}
            >
              4. Data Sharing and Security
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 12,
              }}
            >
              We do not share personal data with third parties except:
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              • Service providers (e.g., cloud storage) under confidentiality
              agreements.
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 12,
              }}
            >
              • Legal requirements or to protect rights (e.g., fraud
              prevention).
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
              }}
            >
              Data is stored securely with encryption, though no system is
              entirely immune to breaches. Notify us at help@starjarrewards.com
              of any concerns.
            </Text>
          </View>

          {/* Free Prize Draw */}
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 12,
              }}
            >
              5. Free Prize Draw
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 12,
              }}
            >
              We incorporate a free prize draw to enhance user engagement,
              governed by the following:
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              • Free Entry: The prize draw is free to enter for all users. No
              purchase or payment is required to participate, complying with UK
              Gambling Act 2005 and U.S. federal and state gambling laws (e.g.,
              no consideration involved).
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              • Eligibility: Entry is granted if at least one child per user
              account completes one reward per month. Subscribed users receive
              an additional 4 entries (total 5), but subscription is optional
              and not a condition of entry.
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              • Draw Process: A random selection occurs monthly based on
              eligible entries. Winners are notified via app alert and must
              email their registered email address to privacy@starjarrewards.com
              to claim the prize.
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              • Publicity: Winners' usernames may be posted on social media
              (e.g., X) for promotional purposes, with consent implied by
              participation unless opted out.
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
              }}
            >
              • Data Use: Email addresses are used solely for prize notification
              and claim verification, deleted after 30 days if unclaimed. This
              ensures compliance as a free promotional activity, not gambling.
            </Text>
          </View>

          {/* International Data Transfers */}
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 12,
              }}
            >
              6. International Data Transfers
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
              }}
            >
              Data may be transferred between the UK and US for app operation.
              Safeguards include standard contractual clauses and adherence to
              UK GDPR and U.S. privacy requirements.
            </Text>
          </View>

          {/* Your Rights and Choices */}
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 12,
              }}
            >
              7. Your Rights and Choices
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
                marginBottom: 12,
              }}
            >
              UK: Right to withdraw consent, access, rectify, erase, restrict,
              or object to processing.
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
              }}
            >
              US: Right to access, correct, or delete personal data, and to
              opt-out of non-essential data use, under state laws and FTC
              guidelines. Contact us at privacy@starjarrewards.com to exercise
              rights.
            </Text>
          </View>

          {/* Retention and Deletion */}
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 12,
              }}
            >
              8. Retention and Deletion
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
              }}
            >
              We retain data while an account is active or for 12 months
              post-deletion request, then securely erased.
            </Text>
          </View>

          {/* Changes to This Policy */}
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 12,
              }}
            >
              9. Changes to This Policy
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
              }}
            >
              We update this policy with notice via app or email. Continued use
              constitutes acceptance.
            </Text>
          </View>

          {/* Contact Us */}
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: "#7C3AED",
                marginBottom: 12,
              }}
            >
              10. Contact Us
            </Text>
            <Text
              style={{
                color: "#374151",
                lineHeight: 22,
                fontSize: 14,
              }}
            >
              For queries, email help@starjarrewards.com
            </Text>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}
