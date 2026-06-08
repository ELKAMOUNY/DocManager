from rest_framework import serializers
from .models import AuditLog
from apps.users.serializers import UserMinimalSerializer

class AuditLogSerializer(serializers.ModelSerializer):
    user           = UserMinimalSerializer(read_only=True)
    action_display = serializers.CharField(source='get_action_display', read_only=True)
    class Meta:
        model  = AuditLog
        fields = ['id','user','action','action_display','document_id','document_title',
                  'details','ip_address','timestamp']
        read_only_fields = fields
