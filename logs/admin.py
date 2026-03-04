from django.contrib import admin
from .models import Log


@admin.register(Log)
class LogAdmin(admin.ModelAdmin):
    list_display = ('user', 'log_level', 'action', 'created_at')
    list_filter = ('log_level', 'created_at')
    search_fields = ('action', 'message', 'user__username')
