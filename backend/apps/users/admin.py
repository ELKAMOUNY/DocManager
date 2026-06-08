from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as Base
from .models import User

@admin.register(User)
class UserAdmin(Base):
    list_display  = ('username','full_name','email','role','department','is_active','created_at')
    list_filter   = ('role','department','is_active')
    search_fields = ('username','first_name','last_name','email')
    ordering      = ('last_name',)
    readonly_fields = ('created_at','updated_at','last_login')
    fieldsets = (
        (None,                  {'fields': ('username','password')}),
        ('Informations',        {'fields': ('first_name','last_name','email','phone','bio','avatar')}),
        ('Rôle & Organisation', {'fields': ('role','department')}),
        ('Permissions',         {'fields': ('is_active','is_staff','is_superuser')}),
        ('Dates',               {'fields': ('last_login','created_at','updated_at')}),
    )
    add_fieldsets = ((None, {'classes': ('wide',), 'fields': (
        'username','email','first_name','last_name','role','department','password1','password2'
    )}),)
