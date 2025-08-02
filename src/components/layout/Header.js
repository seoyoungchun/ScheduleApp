import React, { memo } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

const Header = memo(
  ({
    onImportPress,
    onExportPress,
    onVoiceMenuPress,
    onVoiceSettingsPress,
  }) => {
    return (
      <View style={styles.container}>
        {/* 메인 헤더 */}
        <View style={styles.mainHeader}>
          <View style={styles.titleSection}>
            <Text style={styles.title}>📅 시간표 관리</Text>
            <Text style={styles.subtitle}>나만의 시간표를 만들어보세요</Text>
          </View>
        </View>

        {/* 액션 버튼들 */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={onImportPress}
          >
            <Text style={styles.primaryButtonText}>📁 파일 불러오기</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onExportPress}
          >
            <Text style={styles.secondaryButtonText}>📄 PDF 내보내기</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.voiceButton}
            onPress={onVoiceMenuPress}
          >
            <Text style={styles.voiceButtonText}>🔊</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={onVoiceSettingsPress}
          >
            <Text style={styles.settingsButtonText}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#f8f9fa",
    padding: 20,
  },
  mainHeader: {
    marginBottom: 20,
  },
  titleSection: {
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#6c757d",
    textAlign: "center",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 6,
  },
  primaryButton: {
    flex: 3,
    backgroundColor: "#007bff",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  secondaryButton: {
    flex: 3,
    backgroundColor: "#6c757d",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  voiceButton: {
    flex: 1,
    backgroundColor: "#28a745",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  voiceButtonText: {
    fontSize: 16,
  },
  settingsButton: {
    flex: 1,
    backgroundColor: "#ffc107",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsButtonText: {
    fontSize: 16,
  },
});

export default Header;
