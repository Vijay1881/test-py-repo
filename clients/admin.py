from django.contrib import admin
from .models import Client


@admin.register(Client)
class ClientAdmin(admin.ModelAdmin):
    list_display = ('name', 'company', 'email', 'created_by', 'is_active', 'created_at')
    list_filter = ('is_active', 'created_at')
    search_fields = ('name', 'company', 'email')
    readonly_fields = ('created_at', 'updated_at')
    fieldsets = (
        ('Client Info', {'fields': ('name', 'company', 'email', 'phone', 'address')}),
        ('Details', {'fields': ('created_by', 'is_active')}),
        ('Timestamps', {'fields': ('created_at', 'updated_at'), 'classes': ('collapse',)}),
    )


