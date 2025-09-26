import { readFile, writeFile, mkdir } from "fs/promises";
import path from "path";
import { terminalError, terminalInfo, terminalLog } from "./logger";

const readCallLogsFile = async function (filename: string): Promise<string> {
  try {
    // const filePath = join(process.cwd(), filename);
    const content = await readFile(filename, "utf-8");
    return content;
  } catch (error) {
    throw new Error(`Failed to read file ${filename}: ${error}`);
  }
};

async function saveCallLogsToFile(
  callId: string,
  tag: string,
  logData: any
): Promise<void> {
  const logsDirectory = path.join(process.cwd(), "logs");
  const fileName = `call_id_${tag}_${callId}.debug`;
  const filePath = path.join(logsDirectory, fileName);

  terminalLog(`Storing call logs to file: ${fileName}`);

  setImmediate(async () => {
    try {
      await mkdir(logsDirectory, { recursive: true });
      const logContent = JSON.stringify(logData, null, 2);
      await writeFile(filePath, logContent, "utf8");
      terminalInfo(`Call logs saved to: logs/${fileName}`);
      terminalLog(`Saved log content preview: ${logContent.substring(0, 300)}...`);
    } catch (error) {
      terminalError(`Failed to save log file ${fileName}: ${error}`);
    }
  });
}

export { readCallLogsFile, saveCallLogsToFile };
