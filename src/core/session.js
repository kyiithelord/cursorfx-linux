export function canRenderInSession(sessionMode) {
    return !!sessionMode.hasWindows && !sessionMode.isLocked && !sessionMode.isGreeter;
}
