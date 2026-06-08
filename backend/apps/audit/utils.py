def log_action(user, action, document=None, details='', ip=None):
    from .models import AuditLog
    AuditLog.objects.create(
        user=user, action=action,
        document_id=document.id if document else None,
        document_title=document.title if document else '',
        details=details, ip_address=ip,
    )
