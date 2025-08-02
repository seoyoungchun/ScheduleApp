import React, { useState } from "react";
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  View,
  Text,
  Alert,
} from "react-native";
import * as Speech from "expo-speech";

// 컴포넌트 imports
import Header from "./src/components/layout/Header";
import ScheduleTable from "./src/components/schedule/ScheduleTable";
import EditModal from "./src/components/ui/EditModal";

// 서비스 imports
import {
  selectFile,
  readFileContent,
  parseCsvContent,
  parseTextContent,
  getFileType,
} from "./src/services/fileService";

import { exportToPDF } from "./src/services/pdfService";

// 스토어 import
import useScheduleStore from "./src/store/scheduleStore";

export default function App() {
  // 상태 관리
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCell, setSelectedCell] = useState(null);
  const [inputText, setInputText] = useState("");
  const [memoText, setMemoText] = useState("");
  const [voiceMode, setVoiceMode] = useState(false);
  const [voiceGender, setVoiceGender] = useState("female"); // 'male' 또는 'female'

  // Zustand 스토어
  const { schedule, updateSchedule, getScheduleCell, updateMultipleSchedules } =
    useScheduleStore();

  // 셀 클릭 핸들러
  const handleCellPress = (day, hour) => {
    if (voiceMode) {
      // 음성 모드일 때
      speakCellContent(day, hour);
    } else {
      // 일반 모드일 때
      setSelectedCell({ day, hour });
      const cellData = getScheduleCell(day, hour);
      setInputText(cellData?.subject || "");
      setMemoText(cellData?.memo || "");
      setModalVisible(true);
    }
  };

  // 음성으로 셀 내용 읽기
  const speakCellContent = (day, hour) => {
    const cellData = getScheduleCell(day, hour);

    let speechText = "";

    // 요일과 시간 읽기
    const dayNames = {
      Mon: "월요일",
      Tue: "화요일",
      Wed: "수요일",
      Thu: "목요일",
      Fri: "금요일",
      Sat: "토요일",
      Sun: "일요일",
    };

    const timeText =
      hour < 12
        ? `오전 ${hour}시`
        : hour === 12
        ? "정오 12시"
        : `오후 ${hour - 12}시`;

    speechText = `${dayNames[day]} ${timeText}`;

    // 과목과 메모 추가
    if (cellData?.subject) {
      speechText += `, ${cellData.subject}`;
      if (cellData.memo) {
        speechText += `, ${cellData.memo}`;
      }
    } else if (hour === 12) {
      speechText += ", 점심시간";
    } else {
      speechText += ", 빈 시간";
    }

    // 음성 출력 (성별에 따른 설정)
    const voiceOptions = {
      language: "ko-KR",
      pitch: voiceGender === "male" ? 0.8 : 1.1, // 남성: 낮은 톤, 여성: 높은 톤
      rate: 1.2,
      volume: 1.0,
      quality: "enhanced",
    };

    Speech.speak(speechText, voiceOptions);
  };

  // 저장 핸들러
  const handleSave = () => {
    if (selectedCell) {
      const cellData = {
        subject: inputText.trim(),
        memo: memoText.trim(),
      };
      updateSchedule(selectedCell.day, selectedCell.hour, cellData);
    }
    closeModal();
  };

  // 삭제 핸들러
  const handleDelete = () => {
    if (selectedCell) {
      updateSchedule(selectedCell.day, selectedCell.hour, null);
    }
    closeModal();
  };

  // 모달 닫기
  const closeModal = () => {
    setModalVisible(false);
    setInputText("");
    setMemoText("");
    setSelectedCell(null);
  };

  // 음성 설정 핸들러
  const handleVoiceSettings = () => {
    Alert.alert("음성 설정", "음성 종류를 선택하세요", [
      { text: "취소", style: "cancel" },
      {
        text: "👩 여성 음성",
        onPress: () => {
          setVoiceGender("female");
          Alert.alert("설정 완료", "여성 음성으로 설정되었습니다.");
        },
      },
      {
        text: "👨 남성 음성",
        onPress: () => {
          setVoiceGender("male");
          Alert.alert("설정 완료", "남성 음성으로 설정되었습니다.");
        },
      },
    ]);
  };

  const handleVoiceMenu = () => {
    setVoiceMode(!voiceMode);
    Alert.alert(
      voiceMode ? "음성 모드 종료" : "음성 모드 시작",
      voiceMode
        ? "일반 모드로 전환되었습니다."
        : "시간표에서 원하는 시간을 터치하세요.\n음성으로 내용을 읽어드립니다.",
      [{ text: "확인" }]
    );
  };

  const handleExportPDF = async () => {
    try {
      const scheduleEntries = Object.keys(schedule).length;

      if (scheduleEntries === 0) {
        Alert.alert("알림", "내보낼 시간표 데이터가 없습니다.");
        return;
      }

      Alert.alert(
        "PDF 내보내기",
        `${scheduleEntries}개의 일정을 PDF로 내보내시겠습니까?`,
        [
          { text: "취소", style: "cancel" },
          { text: "내보내기", onPress: () => exportPDF() },
        ]
      );
    } catch (error) {
      Alert.alert("오류", "PDF 내보내기 준비 중 오류가 발생했습니다.");
    }
  };

  const exportPDF = async () => {
    try {
      await exportToPDF(schedule);
      Alert.alert("성공", "PDF가 성공적으로 생성되었습니다!");
    } catch (error) {
      Alert.alert("오류", `PDF 생성 중 오류가 발생했습니다: ${error.message}`);
    }
  };

  const handleImportFile = async () => {
    try {
      const file = await selectFile();
      if (!file) return;

      Alert.alert(
        "파일 선택됨",
        `파일: ${file.name}\n크기: ${(file.size / 1024).toFixed(1)}KB\n형식: ${
          file.mimeType || "알 수 없음"
        }`,
        [
          { text: "취소", style: "cancel" },
          { text: "불러오기", onPress: () => processFile(file) },
        ]
      );
    } catch (error) {
      Alert.alert("오류", error.message);
    }
  };

  // 파일 처리
  const processFile = async (file) => {
    try {
      const content = await readFileContent(file);
      const fileType = getFileType(file);
      let newSchedule = {};

      if (fileType === "csv") {
        newSchedule = parseCsvContent(content);
      } else if (fileType === "text") {
        newSchedule = parseTextContent(content);
      } else {
        // 알 수 없는 형식도 텍스트로 시도
        newSchedule = parseTextContent(content);
      }

      if (Object.keys(newSchedule).length > 0) {
        updateMultipleSchedules(newSchedule);
        Alert.alert(
          "성공",
          `${Object.keys(newSchedule).length}개의 일정이 추가되었습니다.`
        );
      } else {
        Alert.alert(
          "알림",
          '인식할 수 있는 시간표 데이터가 없습니다.\n\n지원 형식:\n- "월 9:00 수학"\n- "월요일 9시 수학"'
        );
      }
    } catch (error) {
      Alert.alert("오류", error.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4CAF50" />

      {/* 헤더 */}
      <Header
        onImportPress={handleImportFile}
        onExportPress={handleExportPDF}
        onVoiceMenuPress={handleVoiceMenu}
        onVoiceSettingsPress={handleVoiceSettings}
      />

      {/* 시간표 테이블 */}
      <ScheduleTable onCellPress={handleCellPress} voiceMode={voiceMode} />

      {/* 하단 안내 */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {voiceMode
            ? "🔊 음성 모드: 시간을 터치하면 음성으로 읽어드립니다"
            : "셀을 탭하여 편집하세요"}
        </Text>
      </View>

      {/* 편집 모달 */}
      <EditModal
        visible={modalVisible}
        selectedCell={selectedCell}
        inputText={inputText}
        memoText={memoText}
        onInputChange={setInputText}
        onMemoChange={setMemoText}
        onSave={handleSave}
        onDelete={handleDelete}
        onClose={closeModal}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f3f4",
  },
  footer: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: "#f8f9fa",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#e9ecef",
  },
  footerText: {
    fontSize: 13,
    color: "#6c757d",
    fontWeight: "500",
  },
});
