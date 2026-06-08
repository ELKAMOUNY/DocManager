import os
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.http import FileResponse, Http404
from django.db.models import Q, Count, Sum
from django_filters.rest_framework import DjangoFilterBackend

from .models import Document, DocumentVersion, DocumentShare
from .serializers import (DocumentListSerializer, DocumentDetailSerializer,
                          DocumentUploadSerializer, DocumentVersionSerializer)
from core.permissions import IsOwnerOrAdmin
from core.utils import get_client_ip
from apps.audit.utils import log_action

class DocumentViewSet(viewsets.ModelViewSet):
    parser_classes  = [MultiPartParser, FormParser, JSONParser]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields   = ['title','description','tags','file_name','folder__name']
    ordering_fields = ['title','created_at','file_size','status']
    ordering        = ['-created_at']
    filterset_fields = {'status':['exact'],'file_type':['exact','in'],
                        'folder':['exact','isnull'],'is_favorite':['exact'],'is_public':['exact']}

    def get_permissions(self):
        if self.action == 'destroy': return [IsOwnerOrAdmin()]
        return [IsAuthenticated()]

    def get_serializer_class(self):
        if self.action == 'list':                    return DocumentListSerializer
        if self.action in ('create','new_version'):  return DocumentUploadSerializer
        return DocumentDetailSerializer

    def get_queryset(self):
        qs = Document.objects.select_related('uploaded_by','folder').filter(is_deleted=False)
        p  = self.request.query_params
        if p.get('date_from'): qs = qs.filter(created_at__date__gte=p['date_from'])
        if p.get('date_to'):   qs = qs.filter(created_at__date__lte=p['date_to'])
        if p.get('tag'):       qs = qs.filter(tags__icontains=p['tag'])
        if not self.request.user.is_manager():
            qs = qs.filter(Q(is_public=True) | Q(uploaded_by=self.request.user))
        return qs

    def perform_create(self, serializer):
        doc = serializer.save(uploaded_by=self.request.user)
        log_action(self.request.user,'upload', document=doc,
                   details=f"Upload : {doc.file_name} ({doc.size_display})", ip=get_client_ip(self.request))

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        log_action(request.user,'view', document=instance, ip=get_client_ip(request))
        return Response(self.get_serializer(instance).data)

    def perform_update(self, serializer):
        doc = serializer.save()
        log_action(self.request.user,'edit', document=doc, ip=get_client_ip(self.request))

    def perform_destroy(self, instance):
        log_action(self.request.user,'delete', details=f"Supprimé : {instance.title}", ip=get_client_ip(self.request))
        instance.soft_delete()

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        doc = self.get_object()
        if not doc.file or not os.path.isfile(doc.file.path):
            raise Http404("Fichier introuvable.")
        log_action(request.user,'download', document=doc, ip=get_client_ip(request))
        return FileResponse(open(doc.file.path,'rb'), as_attachment=True, filename=doc.file_name)

    @action(detail=True, methods=['get'])
    def preview(self, request, pk=None):
        doc = self.get_object()
        if not doc.file: return Response({"detail": "Aucun fichier."}, status=404)
        log_action(request.user,'view', document=doc, ip=get_client_ip(request))
        return Response({'file_url': request.build_absolute_uri(doc.file.url),
                         'file_type': doc.file_type, 'file_name': doc.file_name})

    @action(detail=True, methods=['post'], parser_classes=[MultiPartParser, FormParser])
    def new_version(self, request, pk=None):
        doc  = self.get_object()
        file = request.FILES.get('file')
        if not file: return Response({"detail": "Fichier requis."}, status=400)
        DocumentVersion.objects.create(document=doc, file=doc.file, version=doc.version,
                                        file_size=doc.file_size, uploaded_by=request.user,
                                        note=request.data.get('note',''))
        doc.file=file; doc.file_name=file.name; doc.file_size=file.size
        doc.mime_type=getattr(file,'content_type',''); doc.version+=1; doc.save()
        log_action(request.user,'version_add', document=doc, details=f"v{doc.version}", ip=get_client_ip(request))
        return Response({'detail': f"Version {doc.version} enregistrée.", 'version': doc.version})

    @action(detail=True, methods=['patch'])
    def toggle_favorite(self, request, pk=None):
        doc = self.get_object()
        doc.is_favorite = not doc.is_favorite
        doc.save(update_fields=['is_favorite'])
        return Response({'is_favorite': doc.is_favorite})

    @action(detail=True, methods=['patch'])
    def change_status(self, request, pk=None):
        doc    = self.get_object()
        new_st = request.data.get('status')
        valid  = [s[0] for s in Document.STATUS_CHOICES]
        if new_st not in valid:
            return Response({"status": f"Valeurs valides : {valid}"}, status=400)
        doc.status = new_st; doc.save(update_fields=['status'])
        log_action(request.user,'status_change', document=doc, details=f"→ {new_st}", ip=get_client_ip(request))
        return Response({'status': doc.status})

    @action(detail=True, methods=['post'])
    def share(self, request, pk=None):
        from apps.users.models import User as UserModel
        doc = self.get_object()
        try: target = UserModel.objects.get(pk=request.data.get('user_id'))
        except UserModel.DoesNotExist: return Response({"detail": "Utilisateur introuvable."}, status=404)
        share, created = DocumentShare.objects.update_or_create(
            document=doc, shared_with=target,
            defaults={'permission': request.data.get('permission','read'), 'shared_by': request.user}
        )
        log_action(request.user,'share', document=doc, details=f"→ {target.username}", ip=get_client_ip(request))
        return Response({'detail': f"Partagé avec {target.full_name}."})

    @action(detail=False, methods=['get'])
    def my_documents(self, request):
        qs   = self.get_queryset().filter(uploaded_by=request.user)
        page = self.paginate_queryset(qs)
        return self.get_paginated_response(DocumentListSerializer(page, many=True, context={'request':request}).data)

    @action(detail=False, methods=['get'])
    def favorites(self, request):
        qs   = self.get_queryset().filter(is_favorite=True)
        page = self.paginate_queryset(qs)
        return self.get_paginated_response(DocumentListSerializer(page, many=True, context={'request':request}).data)

    @action(detail=False, methods=['get'])
    def shared_with_me(self, request):
        ids  = DocumentShare.objects.filter(shared_with=request.user).values_list('document_id',flat=True)
        qs   = Document.objects.filter(id__in=ids, is_deleted=False)
        page = self.paginate_queryset(qs)
        return self.get_paginated_response(DocumentListSerializer(page, many=True, context={'request':request}).data)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        qs = self.get_queryset()
        return Response({
            'total':           qs.count(),
            'total_size':      qs.aggregate(s=Sum('file_size'))['s'] or 0,
            'by_status':       list(qs.values('status').annotate(count=Count('id'))),
            'by_type':         list(qs.values('file_type').annotate(count=Count('id')).order_by('-count')),
            'favorites_count': qs.filter(is_favorite=True).count(),
            'review_count':    qs.filter(status='review').count(),
        })

class DocumentRequestViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        from .models import DocumentRequest
        return DocumentRequest.objects.filter(requested_by=self.request.user)
    
    def get_serializer_class(self):
        from .serializers import DocumentRequestSerializer
        return DocumentRequestSerializer
    
    def perform_create(self, serializer):
        serializer.save(requested_by=self.request.user)