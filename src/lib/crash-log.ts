/**
 * A release build closes instantly on an uncaught JS error and leaves no trace on the phone.
 * The global handler saves the error first, so the next launch can show what went wrong.
 * Native (Java/C++) crashes are not caught here: read those with `adb logcat -b crash`.
 */
import { File, Paths } from 'expo-file-system';

function openFile(): File | null {
  try {
    return new File(Paths.document, 'last-crash.txt');
  } catch {
    return null; // e.g. web preview
  }
}
const file = openFile();

function describe(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const stack = (error.stack ?? '').split('\n').slice(1, 8).join('\n');
  return `${error.name}: ${error.message}${stack ? `\n${stack}` : ''}`;
}

export function installCrashHandler() {
  if (typeof ErrorUtils === 'undefined') return;
  const previous = ErrorUtils.getGlobalHandler();
  ErrorUtils.setGlobalHandler((error, isFatal) => {
    if (isFatal && file) {
      try {
        if (!file.exists) file.create();
        file.writeSync(`${new Date().toLocaleString()}\n${describe(error)}`);
      } catch {
        // never let logging get in the way of the original error
      }
    }
    previous(error, isFatal);
  });
}

/** The error that closed the previous session, if any. Cleared once read. */
export function takeLastCrash(): string | null {
  try {
    if (!file?.exists) return null;
    const text = file.textSync();
    file.delete();
    return text;
  } catch {
    return null;
  }
}
