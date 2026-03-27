import { AuditLog } from "../models/AuditLog.js";

async function createAuditLog({ action, userId, meta, ip, userAgent }) {
  try {
    await AuditLog.create({
      action,
      userId: userId || null,
      ip: ip || "",
      userAgent: userAgent || "",
      meta: meta || {}
    });
  } catch (e) {
    // Audit trail should never block core flows.
  }
}

export { createAuditLog };

