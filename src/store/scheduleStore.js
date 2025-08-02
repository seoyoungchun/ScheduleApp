import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

const useScheduleStore = create(
  persist(
    (set, get) => ({
      // 시간표 데이터
      schedule: {},

      // 시간표 업데이트
      updateSchedule: (day, hour, data) => {
        const key = `${day}-${hour}`;
        set((state) => ({
          schedule: {
            ...state.schedule,
            [key]: data,
          },
        }));
      },

      // 특정 셀 조회
      getScheduleCell: (day, hour) => {
        const key = `${day}-${hour}`;
        return get().schedule[key] || null;
      },

      // 시간표 초기화
      clearSchedule: () => {
        set({ schedule: {} });
      },

      // 시간표 전체 설정 (파일 불러오기용)
      setSchedule: (newSchedule) => {
        set({ schedule: newSchedule });
      },

      // 여러 셀 한번에 업데이트 (파일 불러오기용)
      updateMultipleSchedules: (scheduleData) => {
        set((state) => ({
          schedule: {
            ...state.schedule,
            ...scheduleData,
          },
        }));
      },
    }),
    {
      name: "schedule-storage", // 저장소 이름
      storage: createJSONStorage(() => AsyncStorage), // AsyncStorage 사용
    }
  )
);

export default useScheduleStore;
