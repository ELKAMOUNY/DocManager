from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Count
from .models import AuditLog
from .serializers import AuditLogSerializer
from core.permissions import IsManagerOrAdmin

class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset           = AuditLog.objects.select_related('user').all()
    serializer_class   = AuditLogSerializer
    permission_classes = [IsManagerOrAdmin]
    filter_backends    = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields      = ['user__username','document_title','details']
    ordering           = ['-timestamp']
    filterset_fields   = {'action':['exact','in'],'user':['exact']}

    def get_queryset(self):
        qs = super().get_queryset()
        p  = self.request.query_params
        if p.get('date_from'): qs = qs.filter(timestamp__date__gte=p['date_from'])
        if p.get('date_to'):   qs = qs.filter(timestamp__date__lte=p['date_to'])
        return qs

    @action(detail=False, methods=['get'])
    def summary(self, request):
        return Response({
            'total':     AuditLog.objects.count(),
            'by_action': list(AuditLog.objects.values('action').annotate(count=Count('id')).order_by('-count')),
            'by_user':   list(AuditLog.objects.values('user__username').annotate(count=Count('id')).order_by('-count')[:10]),
        })
