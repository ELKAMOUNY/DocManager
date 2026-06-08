from rest_framework import serializers
from .models import Document, DocumentVersion, DocumentShare
from apps.users.serializers import UserMinimalSerializer
from apps.folders.serializers import FolderMinimalSerializer
from django.conf import settings

class DocumentVersionSerializer(serializers.ModelSerializer):
    uploaded_by = UserMinimalSerializer(read_only=True)
    class Meta:
        model  = DocumentVersion
        fields = ['id','version','file','file_size','uploaded_by','note','created_at']

class DocumentShareSerializer(serializers.ModelSerializer):
    shared_with = UserMinimalSerializer(read_only=True)
    shared_by   = UserMinimalSerializer(read_only=True)
    class Meta:
        model  = DocumentShare
        fields = ['id','shared_with','shared_by','permission','created_at','expires_at']

class DocumentListSerializer(serializers.ModelSerializer):
    uploaded_by    = UserMinimalSerializer(read_only=True)
    folder_name    = serializers.CharField(source='folder.name', read_only=True, default=None)
    size_display   = serializers.ReadOnlyField()
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    file_url       = serializers.SerializerMethodField()
    tags_list      = serializers.ReadOnlyField()

    class Meta:
        model  = Document
        fields = ['id','title','file_name','file_type','file_size','size_display','file_url',
                  'folder','folder_name','uploaded_by','status','status_display',
                  'is_favorite','is_public','tags','tags_list','version','created_at','updated_at']

    def get_file_url(self, obj):
        if obj.file:
            req = self.context.get('request')
            return req.build_absolute_uri(obj.file.url) if req else obj.file.url
        return None

class DocumentDetailSerializer(serializers.ModelSerializer):
    uploaded_by    = UserMinimalSerializer(read_only=True)
    folder         = FolderMinimalSerializer(read_only=True)
    size_display   = serializers.ReadOnlyField()
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    file_url       = serializers.SerializerMethodField()
    tags_list      = serializers.ReadOnlyField()
    versions       = DocumentVersionSerializer(many=True, read_only=True)
    shares         = DocumentShareSerializer(many=True, read_only=True)

    class Meta:
        model  = Document
        fields = ['id','title','description','file','file_name','file_type','file_size',
                  'size_display','file_url','mime_type','folder','uploaded_by','status',
                  'status_display','is_favorite','is_public','tags','tags_list',
                  'source_url','version','versions','shares','created_at','updated_at']
        read_only_fields = ['id','uploaded_by','file_size','file_name','mime_type',
                            'file_type','version','created_at','updated_at']

    def get_file_url(self, obj):
        if obj.file:
            req = self.context.get('request')
            return req.build_absolute_uri(obj.file.url) if req else obj.file.url
        return None

class DocumentUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Document
        fields = ['title','description','file','folder','tags','status','is_public','source_url']

    def validate_file(self, value):
        if value is None:
            return value
        if value.size > settings.MAX_UPLOAD_SIZE:
            raise serializers.ValidationError("Fichier trop grand.")
        ext = value.name.rsplit('.', 1)[-1].lower() if '.' in value.name else ''
        allowed = [e for exts in settings.ALLOWED_EXTENSIONS.values() for e in exts]
        if ext not in allowed:
            raise serializers.ValidationError(f"Extension '.{ext}' non autorisée.")
        return value

    def create(self, validated_data):
        f = validated_data.get('file')
        if f:
            validated_data['file_name'] = f.name
            validated_data['file_size'] = f.size
            validated_data['mime_type'] = getattr(f, 'content_type', '')
            if not validated_data.get('title'):
                validated_data['title'] = f.name.rsplit('.', 1)[0].replace('_', ' ')
        else:
            validated_data.setdefault('file_name', validated_data.get('title', 'URL Document'))
        return super().create(validated_data)


    
class DocumentRequestSerializer(serializers.ModelSerializer):
    requested_by = UserMinimalSerializer(read_only=True)
    class Meta:
        model  = __import__('apps.documents.models', fromlist=['DocumentRequest']).DocumentRequest
        fields = ['id', 'requested_by', 'owner', 'folder', 'due_days', 'tags', 'note', 'status', 'created_at']
        read_only_fields = ['id', 'requested_by', 'created_at']
    
    
