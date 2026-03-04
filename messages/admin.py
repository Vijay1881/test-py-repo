from django.contrib import admin
from .models import Message


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'status', 'scheduled_time', 'is_active', 'created_at')
    list_filter = ('status', 'is_active', 'created_at', 'scheduled_time')
    search_fields = ('title', 'content', 'user__username')
    readonly_fields = ('created_at', 'updated_at', 'posted_at')
    fieldsets = (
        ('Message Content', {'fields': ('title', 'content', 'image')}),
        ('Scheduling', {'fields': ('scheduled_time', 'status')}),
        ('Posting', {'fields': ('user', 'client', 'social_accounts')}),
        ('Details', {'fields': ('is_active',)}),
        ('Timestamps', {'fields': ('created_at', 'updated_at', 'posted_at'), 'classes': ('collapse',)}),
    )


