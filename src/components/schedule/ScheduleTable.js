import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import {
  DAYS,
  getScheduleHours,
  formatTime,
  isLunchTime,
} from "../../utils/timeUtils";
import useScheduleStore from "../../store/scheduleStore";

const ScheduleTable = ({ onCellPress }) => {
  const { schedule } = useScheduleStore();
  const hours = getScheduleHours();

  const getCellStyle = (hour) => {
    if (isLunchTime(hour)) {
      return [styles.cell, styles.scheduleCell, styles.lunchCell];
    }
    return [styles.cell, styles.scheduleCell];
  };

  const renderTimeColumn = () => (
    <View style={styles.timeColumn}>
      <View style={[styles.cell, styles.headerCell]}>
        <Text style={styles.headerText}>시간</Text>
      </View>
      {hours.map((hour) => (
        <View key={hour} style={[styles.cell, styles.timeCell]}>
          <Text style={styles.timeText}>{formatTime(hour)}</Text>
        </View>
      ))}
    </View>
  );

  const renderDayColumn = (day) => (
    <View key={day} style={styles.dayColumn}>
      <View style={[styles.cell, styles.headerCell]}>
        <Text style={styles.headerText}>{day}</Text>
      </View>
      {hours.map((hour) => {
        const cellKey = `${day}-${hour}`;
        const cellData = schedule[cellKey];
        const subject = cellData?.subject || "";
        const memo = cellData?.memo || "";

        return (
          <TouchableOpacity
            key={cellKey}
            style={getCellStyle(hour)}
            onPress={() => onCellPress(day, hour)}
            activeOpacity={0.7}
          >
            <Text style={styles.subjectText} numberOfLines={1}>
              {subject}
            </Text>
            {memo && (
              <Text style={styles.memoText} numberOfLines={1}>
                {memo}
              </Text>
            )}
            {isLunchTime(hour) && !subject && (
              <Text style={styles.lunchText}>점심</Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.table}>
          {renderTimeColumn()}
          {DAYS.map((day) => renderDayColumn(day))}
        </View>
      </ScrollView>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  table: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    margin: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: "hidden",
  },
  timeColumn: {
    width: 70,
    backgroundColor: "#f8f9fa",
  },
  dayColumn: {
    width: 90,
  },
  cell: {
    height: 60,
    borderWidth: 0.5,
    borderColor: "#e9ecef",
    justifyContent: "center",
    alignItems: "center",
    padding: 4,
  },
  headerCell: {
    backgroundColor: "#495057",
    height: 45,
  },
  headerText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  timeCell: {
    backgroundColor: "#f8f9fa",
  },
  timeText: {
    fontSize: 11,
    color: "#6c757d",
    fontWeight: "600",
  },
  scheduleCell: {
    backgroundColor: "#fff",
  },
  lunchCell: {
    backgroundColor: "#fff3cd",
  },
  subjectText: {
    fontSize: 11,
    color: "#2c3e50",
    textAlign: "center",
    fontWeight: "600",
  },
  memoText: {
    fontSize: 9,
    color: "#6c757d",
    textAlign: "center",
    marginTop: 2,
    fontStyle: "italic",
  },
  lunchText: {
    fontSize: 10,
    color: "#856404",
    textAlign: "center",
    fontWeight: "500",
  },
});

export default ScheduleTable;
