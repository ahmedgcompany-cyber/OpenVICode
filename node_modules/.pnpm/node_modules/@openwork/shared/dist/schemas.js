export function validateApprovalMode(v) {
    return v === "manual" || v === "auto";
}
export function validateTokenScope(v) {
    return v === "owner" || v === "collaborator" || v === "viewer";
}
export function validateWorkspaceConfig(v) {
    if (typeof v !== "object" || v === null)
        return false;
    const c = v;
    return (c.version === 1 &&
        (c.approval === "manual" || c.approval === "auto") &&
        Array.isArray(c.skills) &&
        Array.isArray(c.plugins) &&
        Array.isArray(c.mcpConnectors) &&
        Array.isArray(c.commands));
}
//# sourceMappingURL=schemas.js.map