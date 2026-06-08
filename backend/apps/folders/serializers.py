from rest_framework import serializers
from .models import Folder
from apps.users.serializers import UserMinimalSerializer

class FolderMinimalSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Folder
        fields = ['id','name','color','parent']

class FolderSerializer(serializers.ModelSerializer):
    created_by     = UserMinimalSerializer(read_only=True)
    full_path      = serializers.CharField(read_only=True)
    document_count = serializers.IntegerField(read_only=True)
    parent_name    = serializers.CharField(source='parent.name', read_only=True, default=None)
    children_count = serializers.SerializerMethodField()

    class Meta:
        model  = Folder
        fields = ['id','name','description','color','parent','parent_name','full_path',
                  'created_by','department','is_public','document_count','children_count',
                  'created_at','updated_at']
        read_only_fields = ['id','created_by','created_at','updated_at']

    def get_children_count(self, obj):
        return obj.children.count()

class FolderTreeSerializer(serializers.ModelSerializer):
    children       = serializers.SerializerMethodField()
    document_count = serializers.IntegerField(read_only=True)
    class Meta:
        model  = Folder
        fields = ['id','name','color','document_count','children']
    def get_children(self, obj):
        return FolderTreeSerializer(obj.children.order_by('name'), many=True).data
