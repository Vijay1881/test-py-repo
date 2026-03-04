from django.contrib import admin
from .models import Analytics


@admin.register(Analytics)
class AnalyticsAdmin(admin.ModelAdmin):
    list_display = ('message', 'views', 'likes', 'engagement_rate', 'created_at')
    list_filter = ('created_at', 'engagement_rate')
    search_fields = ('message__title',)
    readonly_fields = ('created_at', 'last_updated', 'engagement_rate')
    fieldsets = (
        ('Message', {'fields': ('message',)}),
        ('Metrics', {'fields': ('views', 'likes', 'comments', 'shares', 'reach')}),
        ('Analytics', {'fields': ('engagement_rate',)}),
        ('Timestamps', {'fields': ('created_at', 'last_updated'), 'classes': ('collapse',)}),
    )


