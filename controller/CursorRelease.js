// Cross-platform helpers to free the cursor from a game and take/return focus.
import { app } from "electron";
import koffi from "koffi";

const isWin = process.platform === "win32";
const isMac = process.platform === "darwin";

let native = null;
let triedLoad = false;

function load() {
    if (triedLoad) return native;
    triedLoad = true;
    try {
        if (isWin) {
            const lib = koffi.load("user32.dll");
            native = {
                ClipCursor: lib.func("bool __stdcall ClipCursor(void *rect)"),
                GetForegroundWindow: lib.func("void *__stdcall GetForegroundWindow()"),
                SetForegroundWindow: lib.func("bool __stdcall SetForegroundWindow(void *hwnd)"),
                keybd_event: lib.func(
                    "void __stdcall keybd_event(uint8 vk, uint8 scan, uint32 flags, uintptr extra)"
                ),
            };
        } else if (isMac) {
            const lib = koffi.load(
                "/System/Library/Frameworks/CoreGraphics.framework/CoreGraphics"
            );
            native = {
                CGAssociate: lib.func("int CGAssociateMouseAndMouseCursorPosition(uint32 connected)"),
                CGMainDisplayID: lib.func("uint32 CGMainDisplayID()"),
                CGDisplayShowCursor: lib.func("int CGDisplayShowCursor(uint32 display)"),
            };
        }
    } catch (error) {
        console.error("Native cursor release unavailable:", error);
        native = null;
    }
    return native;
}

// Windows only. Mac is easier lol
export function getForegroundWindow() {
    if (!isWin) return null;
    return load()?.GetForegroundWindow() ?? null;
}

export function releaseCursor() {
    const n = load();
    if (!n) return;
    if (isWin) {
        n.ClipCursor(null);
    } else if (isMac) {
        n.CGAssociate(1);
        n.CGDisplayShowCursor(n.CGMainDisplayID());
    }
}

export function grabForeground(win) {
    if (isWin) {
        const n = load();
        if (n) {
            n.keybd_event(0x12, 0, 0, 0);
            n.keybd_event(0x12, 0, 2, 0);
        }
    } else if (isMac) {
        app.focus({ steal: true });
    }
    win.show();
    win.focus();
}

export function restoreForeground(previous, win) {
    if (isWin) {
        if (previous) load()?.SetForegroundWindow(previous);
    } else if (isMac) {
        app.hide();
        setTimeout(() => {
            if (win && !win.isDestroyed()) win.showInactive();
        }, 60);
    }
}