from django.contrib import admin
from .models import SocialAccount


@admin.register(SocialAccount)
class SocialAccountAdmin(admin.ModelAdmin):
    list_display = ('user', 'platform', 'account_name', 'is_active', 'created_at')
    list_filter = ('platform', 'is_active', 'created_at')
    search_fields = ('user__username', 'account_name')
    readonly_fields = ('created_at', 'updated_at')
    fieldsets = (
        ('Account Details', {'fields': ('user', 'platform', 'account_name')}),
        ('Tokens', {'fields': ('access_token', 'refresh_token', 'expires_at')}),
        ('Status', {'fields': ('is_active',)}),
        ('Timestamps', {'fields': ('created_at', 'updated_at'), 'classes': ('collapse',)}),
    )


