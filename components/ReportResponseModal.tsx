import themes from '@/constants/colors'
import { useColorScheme } from 'nativewind'
import React from 'react'
import { ActivityIndicator, Modal, Pressable, Text, TouchableOpacity } from 'react-native'

export type ReportReason = 'harmful' | 'offensive' | 'inaccurate' | 'other'

const REASONS: { value: ReportReason; label: string }[] = [
  { value: 'harmful', label: 'Harmful or unsafe advice' },
  { value: 'offensive', label: 'Offensive or inappropriate' },
  { value: 'inaccurate', label: 'Incorrect information' },
  { value: 'other', label: 'Something else' },
]

interface ReportResponseModalProps {
  visible: boolean
  isSubmitting: boolean
  onSelect: (reason: ReportReason) => void
  onClose: () => void
}

export default function ReportResponseModal({ visible, isSubmitting, onSelect, onClose }: ReportResponseModalProps) {
  const { colorScheme } = useColorScheme()
  const currentTheme = themes[colorScheme || 'light'] ?? themes.light

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0,0,0,0.5)' }}
      >
        {/* Stops taps inside the card from closing it */}
        <Pressable onPress={() => {}} style={{ backgroundColor: currentTheme.background, borderRadius: 16, padding: 20 }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: currentTheme.foreground }}>
            Report this response
          </Text>
          <Text style={{ marginTop: 4, marginBottom: 12, fontSize: 14, color: currentTheme.mutedForeground }}>
            What is wrong with it? We will review the response.
          </Text>

          {REASONS.map(({ value, label }) => (
            <TouchableOpacity
              key={value}
              accessibilityRole="button"
              disabled={isSubmitting}
              onPress={() => onSelect(value)}
              style={{
                padding: 14,
                marginBottom: 8,
                borderRadius: 10,
                backgroundColor: currentTheme.secondary,
                opacity: isSubmitting ? 0.6 : 1,
              }}
            >
              <Text style={{ fontSize: 15, color: currentTheme.foreground }}>{label}</Text>
            </TouchableOpacity>
          ))}

          {isSubmitting ? (
            <ActivityIndicator size="small" color={currentTheme.primary} style={{ padding: 12 }} />
          ) : (
            <TouchableOpacity accessibilityRole="button" onPress={onClose} style={{ padding: 12, alignItems: 'center' }}>
              <Text style={{ fontSize: 15, color: currentTheme.mutedForeground }}>Cancel</Text>
            </TouchableOpacity>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  )
}
