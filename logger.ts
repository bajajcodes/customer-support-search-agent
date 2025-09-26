function displayClock(): string {
  const now = new Date();
  return now.toLocaleTimeString(undefined, {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

type LogLevel = 'INFO' | 'LOG' | 'WARN' | 'ERROR';

function getEmojiForLevel(level: LogLevel): string {
  const emojiMap = {
    'INFO': '🟢',
    'LOG': '🔵',
    'WARN': '🟡',
    'ERROR': '🔴'
  };
  return emojiMap[level];
}

function formatMessage(content: string, level: LogLevel): string {
  const emoji = getEmojiForLevel(level);
  const timestamp = displayClock();
  return `${emoji} ${timestamp} ${content}`;
}

function terminalInfo(message: string) {
  console.log(formatMessage(message, 'INFO'));
}

function terminalLog(message: string) {
  console.log(formatMessage(message, 'LOG'));
}

function terminalWarn(message: string) {
  console.warn(formatMessage(message, 'WARN'));
}

function terminalError(message: string) {
  console.error(formatMessage(message, 'ERROR'));
}

export { terminalInfo, terminalLog, terminalWarn, terminalError };