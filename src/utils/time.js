// src/utils/time.js
function formatTime(date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  const centiseconds = String(Math.floor(date.getMilliseconds() / 10)).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}.${centiseconds}`;
}

function formatTimeParts(date) {
  return {
    main: formatTime(date).slice(0, 8), // HH:MM:SS
    sub: formatTime(date).slice(9)      // cc
  };
}

function getHourForTTS(date) {
  return date.getHours();
}

function getFullTimeForTTS(date) {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  return { hours, minutes };
}

module.exports = { formatTime, formatTimeParts, getHourForTTS, getFullTimeForTTS };