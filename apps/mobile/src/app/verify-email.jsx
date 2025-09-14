import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Mail, CheckCircle } from 'lucide-react-native';

export default function VerifyEmailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerifyCode = async () => {
    if (!verificationCode.trim()) {
      setError('Please enter the verification code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: verificationCode.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Verification failed');
      }

      Alert.alert(
        'Email Verified!',
        'Your email has been verified successfully. You can now sign in to your account.',
        [
          {
            text: 'OK',
            onPress: () => router.replace('/'),
          },
        ]
      );
    } catch (error) {
      console.error('Verification error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#8B5CF6', '#7C3AED', '#6D28D9']}
      style={{ flex: 1, paddingTop: insets.top }}
    >
      <StatusBar style="light" />
      
      <View style={{
        flex: 1,
        padding: 20,
        justifyContent: 'center',
      }}>
        <View style={{
          backgroundColor: 'white',
          borderRadius: 16,
          padding: 24,
          alignItems: 'center',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.25,
          shadowRadius: 12,
          elevation: 8,
        }}>
          <View style={{
            backgroundColor: '#F3F4F6',
            borderRadius: 32,
            padding: 16,
            marginBottom: 24,
          }}>
            <Mail size={32} color="#7C3AED" />
          </View>

          <Text style={{
            fontSize: 24,
            fontWeight: '700',
            color: '#1F2937',
            marginBottom: 8,
            textAlign: 'center',
          }}>
            Verify Your Email
          </Text>

          <Text style={{
            fontSize: 14,
            color: '#6B7280',
            textAlign: 'center',
            marginBottom: 24,
            lineHeight: 20,
          }}>
            Enter the verification code from the email we sent you, or copy and paste the verification link here.
          </Text>

          {error ? (
            <View style={{
              backgroundColor: '#FEE2E2',
              borderWidth: 1,
              borderColor: '#FECACA',
              borderRadius: 8,
              padding: 12,
              marginBottom: 20,
              width: '100%',
            }}>
              <Text style={{
                color: '#DC2626',
                fontSize: 14,
                textAlign: 'center',
              }}>
                {error}
              </Text>
            </View>
          ) : null}

          <View style={{ width: '100%', marginBottom: 24 }}>
            <Text style={{
              fontSize: 14,
              fontWeight: '600',
              color: '#374151',
              marginBottom: 8,
            }}>
              Verification Code or Link
            </Text>
            <TextInput
              value={verificationCode}
              onChangeText={setVerificationCode}
              placeholder="Enter code or paste link"
              style={{
                borderWidth: 1,
                borderColor: '#D1D5DB',
                borderRadius: 8,
                padding: 12,
                fontSize: 16,
                backgroundColor: 'white',
              }}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity
            onPress={handleVerifyCode}
            disabled={loading}
            style={{
              backgroundColor: loading ? '#9CA3AF' : '#7C3AED',
              borderRadius: 8,
              padding: 16,
              width: '100%',
              marginBottom: 16,
            }}
          >
            <Text style={{
              color: 'white',
              fontSize: 16,
              fontWeight: '600',
              textAlign: 'center',
            }}>
              {loading ? 'Verifying...' : 'Verify Email'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              padding: 8,
            }}
          >
            <Text style={{
              color: '#7C3AED',
              fontSize: 14,
              textDecorationLine: 'underline',
            }}>
              Back
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
}