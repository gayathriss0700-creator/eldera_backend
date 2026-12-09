function serializeReading(reading) {
  const date = reading.recordedAt.toISOString().slice(0, 10);
  return {
    id: reading._id.toString(),
    date,
    day: reading.recordedAt.toLocaleDateString('en-US', { weekday: 'short' }),
    heart: reading.heart,
    bp: reading.systolic,
    diastolic: reading.diastolic,
    glucose: reading.glucose,
    temp: reading.temp
  };
}

function serializeAlert(alert) {
  return {
    id: alert._id.toString(),
    type: alert.type,
    title: alert.title,
    detail: alert.detail,
    status: alert.status,
    time: alert.createdAt.toLocaleString()
  };
}

function serializeReminder(reminder) {
  return {
    id: reminder._id.toString(),
    title: reminder.title,
    time: reminder.time,
    done: reminder.done
  };
}

module.exports = { serializeAlert, serializeReading, serializeReminder };
