import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { DAYS, getScheduleHours, formatTime } from "../utils/timeUtils";

/**
 * 시간표를 HTML로 변환
 * @param {Object} schedule - 시간표 데이터
 * @returns {string} HTML 문자열
 */
const generateScheduleHTML = (schedule) => {
  const hours = getScheduleHours();

  // HTML 헤더
  let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>시간표</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          margin: 20px;
          background-color: #f8f9fa;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          padding: 20px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-radius: 10px;
        }
        .title {
          font-size: 28px;
          font-weight: bold;
          margin-bottom: 10px;
        }
        .subtitle {
          font-size: 16px;
          opacity: 0.9;
        }
        .schedule-table {
          width: 100%;
          border-collapse: collapse;
          background: white;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }
        .schedule-table th {
          background-color: #495057;
          color: white;
          padding: 15px 10px;
          text-align: center;
          font-weight: bold;
          font-size: 14px;
        }
        .schedule-table td {
          padding: 15px 10px;
          text-align: center;
          border: 1px solid #dee2e6;
          vertical-align: middle;
          min-height: 50px;
        }
        .time-cell {
          background-color: #f8f9fa;
          font-weight: 600;
          color: #6c757d;
          font-size: 12px;
        }
        .lunch-cell {
          background-color: #fff3cd;
          color: #856404;
        }
        .subject {
          font-weight: bold;
          color: #2c3e50;
          font-size: 12px;
          margin-bottom: 3px;
        }
        .memo {
          font-size: 10px;
          color: #6c757d;
          font-style: italic;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          color: #6c757d;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="title">📅 나의 시간표</div>
        <div class="subtitle">생성일: ${new Date().toLocaleDateString(
          "ko-KR"
        )}</div>
      </div>
      
      <table class="schedule-table">
        <thead>
          <tr>
            <th>시간</th>
  `;

  // 요일 헤더
  DAYS.forEach((day) => {
    html += `<th>${day}</th>`;
  });
  html += `</tr></thead><tbody>`;

  // 시간표 내용
  hours.forEach((hour) => {
    html += `<tr>`;

    // 시간 열
    html += `<td class="time-cell">${formatTime(hour)}</td>`;

    // 각 요일별 셀
    DAYS.forEach((day) => {
      const cellKey = `${day}-${hour}`;
      const cellData = schedule[cellKey];
      const subject = cellData?.subject || "";
      const memo = cellData?.memo || "";

      let cellClass = "";
      let cellContent = "";

      if (hour === 12 && !subject) {
        cellClass = "lunch-cell";
        cellContent = "점심";
      } else if (subject) {
        cellContent = `<div class="subject">${subject}</div>`;
        if (memo) {
          cellContent += `<div class="memo">${memo}</div>`;
        }
      }

      html += `<td class="${cellClass}">${cellContent}</td>`;
    });

    html += `</tr>`;
  });

  html += `
        </tbody>
      </table>
      
      <div class="footer">
        시간표 관리 앱에서 생성됨 | ${new Date().toLocaleString("ko-KR")}
      </div>
    </body>
    </html>
  `;

  return html;
};

/**
 * PDF 생성 및 공유
 * @param {Object} schedule - 시간표 데이터
 * @returns {Promise<boolean>} 성공 여부
 */
export const exportToPDF = async (schedule) => {
  try {
    // HTML 생성
    const html = generateScheduleHTML(schedule);

    // PDF 생성
    const { uri } = await Print.printToFileAsync({
      html,
      base64: false,
      width: 612, // A4 width in points
      height: 792, // A4 height in points
      margins: {
        left: 30,
        top: 30,
        right: 30,
        bottom: 30,
      },
    });

    // 파일 공유 가능 여부 확인
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "시간표 PDF 공유",
        UTI: "com.adobe.pdf",
      });
      return true;
    } else {
      throw new Error("공유 기능을 사용할 수 없습니다.");
    }
  } catch (error) {
    console.error("PDF 내보내기 오류:", error);
    throw error;
  }
};

/**
 * 이미지로 내보내기 (추후 구현 예정)
 * @param {Object} schedule - 시간표 데이터
 */
export const exportToImage = async (schedule) => {
  // 추후 구현
  throw new Error("이미지 내보내기는 아직 구현되지 않았습니다.");
};
