from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Folder
from .serializers import FolderSerializer, FolderTreeSerializer, FolderMinimalSerializer
from core.utils import get_client_ip
from apps.audit.utils import log_action

class FolderViewSet(viewsets.ModelViewSet):
    serializer_class   = FolderSerializer
    permission_classes = [IsAuthenticated]
    filter_backends    = [filters.SearchFilter, filters.OrderingFilter]
    search_fields      = ['name','description','department']
    ordering           = ['name']

    def get_queryset(self):
        qs = Folder.objects.select_related('created_by','parent')
        p  = self.request.query_params
        if p.get('parent') in ('null',''):
            qs = qs.filter(parent__isnull=True)
        elif p.get('parent'):
            qs = qs.filter(parent_id=p['parent'])
        if p.get('department'):
            qs = qs.filter(department__icontains=p['department'])
        return qs

    def perform_create(self, serializer):
        folder = serializer.save(created_by=self.request.user)
        log_action(self.request.user,'folder_create', details=f"Dossier : {folder.full_path}", ip=get_client_ip(self.request))

    def perform_destroy(self, instance):
        log_action(self.request.user,'folder_delete', details=f"Dossier supprimé : {instance.name}", ip=get_client_ip(self.request))
        instance.delete()

    @action(detail=False, methods=['get'])
    def tree(self, request):
        roots = Folder.objects.filter(parent__isnull=True).order_by('name')
        return Response(FolderTreeSerializer(roots, many=True).data)

    @action(detail=True, methods=['get'])
    def ancestors(self, request, pk=None):
        folder = self.get_object()
        data   = [{'id':f.id,'name':f.name} for f in folder.get_ancestors()]
        data.append({'id':folder.id,'name':folder.name})
        return Response(data)

    @action(detail=True, methods=['get'])
    def children(self, request, pk=None):
        return Response(FolderMinimalSerializer(self.get_object().children.order_by('name'), many=True).data)

    @action(detail=True, methods=['get'])
    def documents(self, request, pk=None):
        from apps.documents.models import Document
        from apps.documents.serializers import DocumentListSerializer
        from core.pagination import StandardPagination
        docs   = Document.objects.filter(folder=self.get_object(), is_deleted=False)
        pag    = StandardPagination()
        page   = pag.paginate_queryset(docs, request)
        return pag.get_paginated_response(DocumentListSerializer(page, many=True, context={'request':request}).data)
