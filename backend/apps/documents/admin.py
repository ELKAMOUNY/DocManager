from django.contrib import admin
from .models import Document, DocumentVersion, DocumentShare

@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display  = ('title','file_type','folder','uploaded_by','status','version','created_at')
    list_filter   = ('status','file_type','is_favorite','is_public','is_deleted')
    search_fields = ('title','description','tags','file_name')
    readonly_fields = ('file_name','file_size','mime_type','version','created_at','updated_at')

@admin.register(DocumentVersion)
class VersionAdmin(admin.ModelAdmin):
    list_display = ('document','version','uploaded_by','created_at')

@admin.register(DocumentShare)
class ShareAdmin(admin.ModelAdmin):
    list_display = ('document','shared_with','permission','shared_by','created_at')
