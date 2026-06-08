from django.contrib import admin
from .models import Folder

@admin.register(Folder)
class FolderAdmin(admin.ModelAdmin):
    list_display  = ('name','full_path','department','created_by','is_public','created_at')
    list_filter   = ('department','is_public')
    search_fields = ('name','description')
    readonly_fields = ('created_at','updated_at')
