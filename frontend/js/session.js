const SESSION_KEY = "fitontrack.session";
const SELECTED_ALUNO_KEY = "fitontrack.selectedAlunoId";

function getAppRootUrl() {
    const currentUrl = new URL(window.location.href);
    const pathname = currentUrl.pathname.replace(/\\/g, "/");
    const frontendIndex = pathname.indexOf("/frontend/");

    if (frontendIndex >= 0) {
        const frontendRootPath = pathname.slice(0, frontendIndex + "/frontend/".length);
        return new URL(frontendRootPath, currentUrl).href;
    }

    return new URL("./", currentUrl).href;
}

export function saveSession(session) {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function getSession() {
    const rawValue = window.localStorage.getItem(SESSION_KEY);
    if (!rawValue) return null;

    try {
        return JSON.parse(rawValue);
    } catch {
        clearSession();
        return null;
    }
}

export function clearSession() {
    window.localStorage.removeItem(SESSION_KEY);
}

export function saveSelectedAlunoId(alunoId) {
    window.localStorage.setItem(SELECTED_ALUNO_KEY, String(alunoId));
}

export function getSelectedAlunoId() {
    return window.localStorage.getItem(SELECTED_ALUNO_KEY);
}

export function clearSelectedAlunoId() {
    window.localStorage.removeItem(SELECTED_ALUNO_KEY);
}

export function redirectTo(path) {
    if (/^https?:\/\//i.test(path)) {
        window.location.href = path;
        return;
    }

    const normalizedPath = String(path || "").replace(/^\/+/, "");
    const targetPath = normalizedPath || "index.html";

    window.location.href = new URL(targetPath, getAppRootUrl()).href;
}
