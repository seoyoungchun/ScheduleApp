import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { DAYS } from "../utils/timeUtils";

/**
 * 파일 선택 및 정보 반환
 * @returns {Promise<Object|null>} 선택된 파일 정보
 */
export const selectFile = async () => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        "text/csv",
        "text/plain",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "text/*",
        "*/*",
      ],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (!result.canceled && result.assets[0]) {
      return result.assets[0];
    }
    return null;
  } catch (error) {
    throw new Error("파일을 선택하는 중 오류가 발생했습니다.");
  }
};

/**
 * 파일 내용 읽기
 * @param {Object} file - 파일 객체
 * @returns {Promise<string>} 파일 내용
 */
export const readFileContent = async (file) => {
  try {
    return await FileSystem.readAsStringAsync(file.uri);
  } catch (error) {
    throw new Error("파일을 읽는 중 오류가 발생했습니다.");
  }
};

/**
 * CSV 내용 파싱
 * @param {string} content - CSV 문자열
 * @returns {Object} 파싱된 스케줄 데이터
 */
export const parseCsvContent = (content) => {
  const lines = content.split("\n").filter((line) => line.trim());
  const newSchedule = {};

  // 간단한 CSV 파싱 (시간,요일,과목,메모 형식)
  lines.forEach((line, index) => {
    if (index === 0) return; // 헤더 스킵

    const [timeStr, day, subject, memo] = line.split(",").map((s) => s.trim());
    const hour = parseInt(timeStr.split(":")[0]);

    if (hour >= 9 && hour <= 22 && DAYS.includes(day)) {
      const key = `${day}-${hour}`;
      newSchedule[key] = {
        subject: subject || "",
        memo: memo || "",
      };
    }
  });

  return newSchedule;
};

/**
 * 텍스트 파일 파싱 (CSV가 아닌 일반 텍스트)
 * @param {string} content - 텍스트 내용
 * @returns {Object} 파싱된 데이터
 */
export const parseTextContent = (content) => {
  const newSchedule = {};
  const lines = content.split("\n").filter((line) => line.trim());

  lines.forEach((line) => {
    // 다양한 형식 지원
    // "월 9:00 수학" 또는 "월요일 9시 수학" 등
    const patterns = [
      /([월화수목금토일])\s*(\d{1,2}):?(\d{0,2})\s*(.+)/, // 월 9:00 수학
      /([월화수목금토일])요일\s*(\d{1,2})시\s*(.+)/, // 월요일 9시 수학
      /(\d{1,2}):(\d{2})\s*([월화수목금토일])\s*(.+)/, // 9:00 월 수학
    ];

    for (let pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        let day, hour, subject;

        if (pattern === patterns[0]) {
          // 월 9:00 수학
          day = match[1];
          hour = parseInt(match[2]);
          subject = match[4];
        } else if (pattern === patterns[1]) {
          // 월요일 9시 수학
          day = match[1];
          hour = parseInt(match[2]);
          subject = match[3];
        } else if (pattern === patterns[2]) {
          // 9:00 월 수학
          hour = parseInt(match[1]);
          day = match[3];
          subject = match[4];
        }

        if (
          hour >= 9 &&
          hour <= 22 &&
          ["월", "화", "수", "목", "금", "토", "일"].includes(day)
        ) {
          const key = `${day}-${hour}`;
          newSchedule[key] = {
            subject: subject.trim(),
            memo: "",
          };
        }
        break;
      }
    }
  });

  return newSchedule;
};

/**
 * 파일 형식 확인
 * @param {Object} file - 파일 객체
 * @returns {string} 파일 타입 ('csv', 'text', 'pdf', 'unknown')
 */
export const getFileType = (file) => {
  const fileName = file.name.toLowerCase();
  const mimeType = file.mimeType;

  if (fileName.includes(".csv") || mimeType === "text/csv") {
    return "csv";
  } else if (fileName.includes(".txt") || mimeType === "text/plain") {
    return "text";
  } else if (fileName.includes(".pdf") || mimeType === "application/pdf") {
    return "pdf";
  }
  return "unknown";
};
