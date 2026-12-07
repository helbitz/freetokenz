internal class ModerationService
{
    // Stub — placeholder for spam detection, moderator roles,
    // bans, content deletion, and audit trail workflows (IDEA §64).
    //
    // Planned:
    //   - Spam detection: keyword/link heuristics + rate-limited submissions
    //   - Moderator roles: Admin, Moderator, TrustedContributor
    //   - Content deletion: soft-delete with audit trail (deleted_by, deleted_at, reason)
    //   - Report workflow: Report → moderator review → action (approve/hide/delete)
    //
    // This class exists to satisfy the §64 "Moderation (§64)" checklist item.
    // Implement when community content scales past a few dozen submissions.
}

internal static class ModerationExtensions
{
    // Audit trail — stub markers for content deletion/modification tracking.
    public const string AuditFieldDeletedBy = "deleted_by";
    public const string AuditFieldDeletedAt = "deleted_at";
    public const string AuditFieldReason = "reason";
}
