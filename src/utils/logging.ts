/**
 * Minimal logging utility for consistent output formatting.
 */

type LogLevel = "info" | "debug" | "warn" | "error";

function timestamp(): string {
  return new Date().toISOString();
}

function log(level: LogLevel, module: string, message: string): void {
  console.log(`${timestamp()} | ${level.toUpperCase().padEnd(5)} | ${module} | ${message}`);
}

export function info(module: string, message: string): void {
  log("info", module, message);
}

export function debug(module: string, message: string): void {
  log("debug", module, message);
}

export function warn(module: string, message: string): void {
  log("warn", module, message);
}

export function error(module: string, message: string): void {
  log("error", module, message);
}
