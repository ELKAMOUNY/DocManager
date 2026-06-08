from django.contrib import admin
from .models import AuditLog

@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display  = ('timestamp','user','action','document_title','ip_address')
    list_filter   = ('action',)
    search_fields = ('user__username','document_title','details')
    readonly_fields = ('timestamp',)
    def has_add_permission(self, r):    return False
    def has_change_permission(self, r, o=None): return False
