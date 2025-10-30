from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required, user_passes_test
from django.contrib.auth import authenticate, login, logout
from django.contrib import messages
from django.contrib.auth.forms import AuthenticationForm
from django.http import JsonResponse
from django.core.paginator import Paginator
from django.db.models import Q, Count
from django.utils import timezone
from datetime import datetime, timedelta
from .models import Usuario, RegistroAcceso
from .forms import UsuarioForm, RegistroAccesoForm, BuscarUsuarioForm

# Verificar si el usuario es administrador
def es_administrador(user):
    return user.is_authenticated and (user.is_superuser or user.is_staff)

# Vista de login
def login_view(request):
    if request.user.is_authenticated:
        return redirect('appi:dashboard')
    
    if request.method == 'POST':
        form = AuthenticationForm(request, data=request.POST)
        if form.is_valid():
            username = form.cleaned_data.get('username')
            password = form.cleaned_data.get('password')
            user = authenticate(username=username, password=password)
            if user is not None:
                login(request, user)
                messages.success(request, f'Bienvenido {username}!')
                return redirect('appi:dashboard')
            else:
                messages.error(request, 'Usuario o contraseña incorrectos.')
        else:
            messages.error(request, 'Error en el formulario.')
    else:
        form = AuthenticationForm()
    
    return render(request, 'registration/login.html', {'form': form})

# Vista de logout
def logout_view(request):
    logout(request)
    messages.success(request, 'Has cerrado sesión correctamente.')
    return redirect('appi:login')

# Dashboard principal
@login_required
@user_passes_test(es_administrador)
def dashboard_view(request):
    # Estadísticas básicas
    total_usuarios = Usuario.objects.count()
    usuarios_activos = Usuario.objects.filter(estado='activo').count()
    total_accesos_hoy = RegistroAcceso.objects.filter(
        fecha_hora__date=timezone.now().date()
    ).count()
    
    # Últimos registros de acceso
    ultimos_accesos = RegistroAcceso.objects.select_related('usuario').order_by('-fecha_hora')[:5]
    
    context = {
        'total_usuarios': total_usuarios,
        'usuarios_activos': usuarios_activos,
        'total_accesos_hoy': total_accesos_hoy,
        'ultimos_accesos': ultimos_accesos,
    }
    return render(request, 'appi/dashboard.html', context)

# Vista principal (home)
def home_view(request):
    if request.user.is_authenticated:
        return redirect('appi:dashboard')
    return render(request, 'home.html')

# CRUD DE USUARIOS

# Listar usuarios
@login_required
@user_passes_test(es_administrador)
def lista_usuarios(request):
    form_buscar = BuscarUsuarioForm(request.GET)
    usuarios = Usuario.objects.all()
    
    # Aplicar filtros de búsqueda
    if form_buscar.is_valid():
        buscar = form_buscar.cleaned_data.get('buscar')
        estado = form_buscar.cleaned_data.get('estado')
        
        if buscar:
            usuarios = usuarios.filter(
                Q(nombres__icontains=buscar) |
                Q(apellidos__icontains=buscar) |
                Q(numero_documento__icontains=buscar) |
                Q(email__icontains=buscar)
            )
        
        if estado:
            usuarios = usuarios.filter(estado=estado)
    
    # Paginación
    paginator = Paginator(usuarios, 10)  # 10 usuarios por página
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)
    
    context = {
        'page_obj': page_obj,
        'form_buscar': form_buscar,
        'total_usuarios': usuarios.count(),
    }
    return render(request, 'usuarios/lista.html', context)

# Crear usuario
@login_required
@user_passes_test(es_administrador)
def crear_usuario(request):
    if request.method == 'POST':
        form = UsuarioForm(request.POST)
        if form.is_valid():
            usuario = form.save()
            messages.success(request, f'Usuario {usuario.nombre_completo} creado exitosamente.')
            return redirect('appi:lista_usuarios')
        else:
            messages.error(request, 'Por favor corrige los errores en el formulario.')
    else:
        form = UsuarioForm()
    
    return render(request, 'usuarios/crear.html', {'form': form})

# Ver detalles de usuario
@login_required
@user_passes_test(es_administrador)
def detalle_usuario(request, numero_documento):
    usuario = get_object_or_404(Usuario, numero_documento=numero_documento)
    
    # Últimos accesos del usuario
    accesos = RegistroAcceso.objects.filter(usuario=usuario).order_by('-fecha_hora')[:10]
    
    context = {
        'usuario': usuario,
        'accesos': accesos,
    }
    return render(request, 'usuarios/detalle.html', context)

# Editar usuario
@login_required
@user_passes_test(es_administrador)
def editar_usuario(request, numero_documento):
    usuario = get_object_or_404(Usuario, numero_documento=numero_documento)
    
    if request.method == 'POST':
        form = UsuarioForm(request.POST, instance=usuario)
        if form.is_valid():
            usuario = form.save()
            messages.success(request, f'Usuario {usuario.nombre_completo} actualizado exitosamente.')
            return redirect('appi:detalle_usuario', numero_documento=usuario.numero_documento)
        else:
            messages.error(request, 'Por favor corrige los errores en el formulario.')
    else:
        form = UsuarioForm(instance=usuario)
    
    context = {
        'form': form,
        'usuario': usuario,
    }
    return render(request, 'usuarios/editar.html', context)

# Eliminar usuario
@login_required
@user_passes_test(es_administrador)
def eliminar_usuario(request, numero_documento):
    usuario = get_object_or_404(Usuario, numero_documento=numero_documento)
    
    if request.method == 'POST':
        nombre_completo = usuario.nombre_completo
        usuario.delete()
        messages.success(request, f'Usuario {nombre_completo} eliminado exitosamente.')
        return redirect('appi:lista_usuarios')
    
    context = {'usuario': usuario}
    return render(request, 'usuarios/eliminar.html', context)

# CRUD DE REGISTROS DE ACCESO

# Listar registros de acceso
@login_required
@user_passes_test(es_administrador)
def lista_accesos(request):
    accesos = RegistroAcceso.objects.select_related('usuario').order_by('-fecha_hora')
    
    # Filtros opcionales
    fecha_desde = request.GET.get('fecha_desde')
    fecha_hasta = request.GET.get('fecha_hasta')
    tipo_acceso = request.GET.get('tipo_acceso')
    usuario_id = request.GET.get('usuario')
    
    if fecha_desde:
        accesos = accesos.filter(fecha_hora__date__gte=fecha_desde)
    if fecha_hasta:
        accesos = accesos.filter(fecha_hora__date__lte=fecha_hasta)
    if tipo_acceso:
        accesos = accesos.filter(tipo_acceso=tipo_acceso)
    if usuario_id:
        accesos = accesos.filter(usuario__numero_documento=usuario_id)
    
    # Paginación
    paginator = Paginator(accesos, 20)  # 20 registros por página
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)
    
    # Para el filtro de usuarios
    usuarios = Usuario.objects.filter(estado='activo').order_by('apellidos', 'nombres')
    
    context = {
        'page_obj': page_obj,
        'usuarios': usuarios,
        'fecha_desde': fecha_desde,
        'fecha_hasta': fecha_hasta,
        'tipo_acceso': tipo_acceso,
        'usuario_id': usuario_id,
        'total_accesos': accesos.count(),
    }
    return render(request, 'accesos/lista.html', context)

# Crear registro de acceso manual
@login_required
@user_passes_test(es_administrador)
def crear_acceso(request):
    if request.method == 'POST':
        form = RegistroAccesoForm(request.POST)
        if form.is_valid():
            acceso = form.save()
            messages.success(request, f'Registro de acceso creado para {acceso.usuario.nombre_completo}.')
            return redirect('appi:lista_accesos')
        else:
            messages.error(request, 'Por favor corrige los errores en el formulario.')
    else:
        form = RegistroAccesoForm()
    
    return render(request, 'accesos/crear.html', {'form': form})

# API para estadísticas del dashboard
@login_required
@user_passes_test(es_administrador)
def api_estadisticas_dashboard(request):
    hoy = timezone.now().date()
    hace_7_dias = hoy - timedelta(days=7)
    
    # Accesos por día en los últimos 7 días
    accesos_por_dia = []
    for i in range(7):
        fecha = hace_7_dias + timedelta(days=i)
        count = RegistroAcceso.objects.filter(fecha_hora__date=fecha).count()
        accesos_por_dia.append({
            'fecha': fecha.strftime('%d/%m'),
            'count': count
        })
    
    # Distribución por tipo de acceso
    tipos_acceso = RegistroAcceso.objects.values('tipo_acceso').annotate(
        count=Count('tipo_acceso')
    )
    
    data = {
        'accesos_por_dia': accesos_por_dia,
        'tipos_acceso': list(tipos_acceso),
    }
    
    return JsonResponse(data)
