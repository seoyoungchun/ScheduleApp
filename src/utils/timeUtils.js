// 시간 관련 유틸리티 함수들

/**
 * 시간을 00:00 형식으로 포맷팅
 * @param {number} hour - 시간 (9-22)
 * @returns {string} - 포맷된 시간 문자열
 */
export const formatTime = (hour) => {
  return `${hour.toString().padStart(2, "0")}:00`;
};

/**
 * 점심시간인지 확인
 * @param {number} hour - 시간
 * @returns {boolean} - 점심시간 여부
 */
export const isLunchTime = (hour) => {
  return hour === 12;
};

/**
 * 시간표에 사용할 시간 배열 생성 (9시~22시)
 * @returns {number[]} - 시간 배열
 */
export const getScheduleHours = () => {
  return Array.from({ length: 14 }, (_, i) => i + 9);
};

/**
 * 요일 배열
 */
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
